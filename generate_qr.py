"""Create a QR PNG for the deployed greeting URL, not a localhost URL."""
from urllib.parse import urlparse
from pathlib import Path
import argparse
import qrcode

parser=argparse.ArgumentParser(description="Generate a QR code for your published greeting.")
parser.add_argument("url", nargs="?", help="Public HTTPS URL of the deployed greeting")
parser.add_argument("--output", default="surprise_qr.png")
args=parser.parse_args()
url=(args.url or input("Paste the public HTTPS website URL: ")).strip()
parsed=urlparse(url)
if parsed.scheme!="https" or not parsed.hostname or parsed.hostname in ("localhost","127.0.0.1","0.0.0.0"):
    parser.error("Use the deployed public HTTPS address, not a local address.")
qr=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H,box_size=14,border=4)
qr.add_data(url)
qr.make(fit=True)
qr.make_image(fill_color="#371628",back_color="white").save(args.output)
print("QR saved:",Path(args.output).resolve())
