"""Generate the two one-bar exercises as type-0 MIDI files (480 PPQ)."""
from pathlib import Path
from struct import pack

DEST = Path(__file__).resolve().parents[2] / "examples" / "midi"


def delta(ticks):
    data = [ticks & 127]
    while ticks >= 128:
        ticks >>= 7
        data.insert(0, 128 | (ticks & 127))
    return bytes(data)


def write(name, numerator, denominator_power, tempo, clicks, strikes):
    track = bytearray([0, 255, 88, 4, numerator, denominator_power, clicks, 8])
    track.extend(bytes([0, 255, 81, 3]) + tempo.to_bytes(3, "big"))
    wait = 0
    for note, velocity in strikes:
        if note is None:
            wait += 240
            continue
        track.extend(delta(wait) + bytes([0x99, note, velocity]))
        track.extend(delta(60) + bytes([0x89, note, 0]))
        wait = 180
    track.extend(delta(wait) + bytes([255, 47, 0]))
    DEST.mkdir(parents=True, exist_ok=True)
    header = b"MThd" + pack(">IHHH", 6, 0, 1, 480)
    (DEST / name).write_bytes(header + b"MTrk" + pack(">I", len(track)) + track)


if __name__ == "__main__":
    write("reel.mid", 4, 2, 625000, 24,
          [(36, 108), (39, 62), (37, 87), (38, 58),
           (40, 100), (39, 62), (37, 87), (38, 58)])
    write("gigue.mid", 6, 3, 555556, 36,
          [(36, 108), (39, 60), (38, 67), (41, 101), (38, 60), (39, 67)])
    write("tic-et-tac.mid", 2, 2, round(60_000_000 / 133), 24,
          [(60, 104), (61, 85), (62, 100), (None, 0)])
