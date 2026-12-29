#!/usr/bin/env python3
"""
Linux TUN adapter helper for sroff-crack LAN rooms.
Creates a /dev/net/tun interface (sroff0), assigns 10.66.0.X/24,
and bridges IPv4 packets over a local TCP IPC socket to Electron.
"""
import argparse
import fcntl
import os
import select
import shutil
import signal
import socket
import struct
import subprocess
import sys

TUNSETIFF = 0x400454CA
IFF_TUN = 0x0001
IFF_NO_PI = 0x1000
IFACE_NAME = "sroff0"

IP_BIN = shutil.which("ip") or next((p for p in ("/sbin/ip", "/usr/sbin/ip", "/bin/ip") if os.path.exists(p)), "ip")
MODPROBE_BIN = shutil.which("modprobe") or next((p for p in ("/sbin/modprobe", "/usr/sbin/modprobe") if os.path.exists(p)), "modprobe")


def ensure_tun_device():
    if os.path.exists("/dev/net/tun"):
        return
    try:
        subprocess.run([MODPROBE_BIN, "tun"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass
    if not os.path.exists("/dev/net/tun"):
        try:
            os.makedirs("/dev/net", exist_ok=True)
            os.mknod("/dev/net/tun", 0o666 | 0o020000, os.makedev(10, 200))
        except Exception:
            pass


def run_ip(args):
    subprocess.run([IP_BIN, *args], check=True)


def cleanup_iface():
    try:
        subprocess.run([IP_BIN, "link", "delete", IFACE_NAME], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ip", required=True)
    parser.add_argument("--ipc-port", required=True, type=int)
    args = parser.parse_args()

    cleanup_iface()
    ensure_tun_device()

    try:
        tun_fd = os.open("/dev/net/tun", os.O_RDWR)
    except OSError as exc:
        sys.stderr.write(f"Impossible d'ouvrir /dev/net/tun ({exc}). Si tu es dans un conteneur Docker/VM, vérifie --device /dev/net/tun ou modprobe tun.\n")
        sys.exit(1)
    ifr = struct.pack("16sH", IFACE_NAME.encode("ascii"), IFF_TUN | IFF_NO_PI)
    fcntl.ioctl(tun_fd, TUNSETIFF, ifr)

    try:
        run_ip(["addr", "flush", "dev", IFACE_NAME])
        run_ip(["addr", "add", f"{args.ip}/24", "dev", IFACE_NAME])
        run_ip(["link", "set", "dev", IFACE_NAME, "mtu", "1380", "up"])
    except Exception as exc:
        os.close(tun_fd)
        cleanup_iface()
        sys.stderr.write(f"Failed to configure {IFACE_NAME}: {exc}\n")
        sys.exit(1)

    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
    sock.connect(("127.0.0.1", args.ipc_port))

    running = True

    def stop_handler(_sig, _frame):
        nonlocal running
        running = False

    signal.signal(signal.SIGTERM, stop_handler)
    signal.signal(signal.SIGINT, stop_handler)

    rx_buf = bytearray()
    try:
        while running:
            rlist, _, _ = select.select([tun_fd, sock], [], [], 0.5)
            if tun_fd in rlist:
                pkt = os.read(tun_fd, 65535)
                if not pkt:
                    break
                if len(pkt) >= 20 and (pkt[0] >> 4) == 4:
                    sock.sendall(struct.pack("<I", len(pkt)) + pkt)
            if sock in rlist:
                chunk = sock.recv(65536)
                if not chunk:
                    break
                rx_buf.extend(chunk)
                while len(rx_buf) >= 4:
                    pkt_len = struct.unpack("<I", rx_buf[:4])[0]
                    if pkt_len == 0 or pkt_len > 65535:
                        running = False
                        break
                    if len(rx_buf) < 4 + pkt_len:
                        break
                    pkt = bytes(rx_buf[4 : 4 + pkt_len])
                    del rx_buf[: 4 + pkt_len]
                    os.write(tun_fd, pkt)
    finally:
        try:
            sock.close()
        except Exception:
            pass
        try:
            os.close(tun_fd)
        except Exception:
            pass
        cleanup_iface()


if __name__ == "__main__":
    main()
