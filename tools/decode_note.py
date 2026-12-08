"""Decode a classroom exhibit without reading files or using a network."""

import argparse
import base64
import binascii
import codecs


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("method", choices=["base64", "rot13", "hex"])
    parser.add_argument("text", help="Quote the exhibit value if it contains spaces")
    args = parser.parse_args()

    try:
        if args.method == "base64":
            result = base64.b64decode(args.text, validate=True).decode("ascii")
        elif args.method == "rot13":
            result = codecs.decode(args.text, "rot_13")
        else:
            result = f"{int(args.text, 16):+d} seconds"
    except (ValueError, binascii.Error) as error:
        parser.error(f"Invalid {args.method} exhibit: {error}")
    print(result)


if __name__ == "__main__":
    main()
