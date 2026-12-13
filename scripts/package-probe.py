"""Build the registration probe as a ZIP with the Kaiden .cdix suffix."""

import argparse
from pathlib import Path
from tempfile import NamedTemporaryFile
from zipfile import ZIP_STORED, ZipFile, ZipInfo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "output", nargs="?", type=Path,
        default=Path("dist/copilot-registration-probe.cdix"),
    )
    output = parser.parse_args().output
    if output.suffix != ".cdix":
        parser.error("output must use the .cdix suffix")

    probe = Path(__file__).resolve().parents[1] / "probe"
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=output.parent, delete=False) as archive_file:
        temporary = Path(archive_file.name)
    try:
        with ZipFile(temporary, "w") as archive:
            for name in ("package.json", "extension.js"):
                entry = ZipInfo(name)
                entry.create_system = 3  # Store the same Unix file mode on every platform.
                entry.external_attr = 0o100644 << 16
                archive.writestr(entry, (probe / name).read_bytes(), ZIP_STORED)
        temporary.replace(output)
    finally:
        temporary.unlink(missing_ok=True)

    print(output)


if __name__ == "__main__":
    main()
