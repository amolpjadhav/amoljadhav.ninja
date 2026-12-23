#!/usr/bin/env python3
"""python-chess check for drafts/gambits-traps-and-quick-mates.md.

Verifies EVERY board line in the draft: legality, exact SAN (including
x/+/# — parse_san accepts loose notation, so each token is compared
against the canonical board.san(move)), caption count, checkmate for
the mate boards, and final material for the lines whose text makes a
material claim.

Run (needs python-chess, which is not part of the Node toolchain):
    pip install python-chess
    python3 lib/chess/gambits-guide.check.py

The same checks run in CI via chess.js: lib/chess/gambits-guide.test.mjs
"""
import pathlib
import re
import sys

import chess

ROOT = pathlib.Path(__file__).resolve().parents[2]
DRAFTS = [
    (ROOT / "drafts" / "gambits-traps-and-quick-mates.md", 18),
    (ROOT / "drafts" / "gambits-traps-and-quick-mates-part-2.md", 5),
]
VALUE = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 0}
MATERIAL_TRAPS = {"16", "17"}  # labelled "Material trap: the game is lost, not mated"
MATERIAL = {"15": 0}  # from White's perspective at the final position


def main() -> int:
    import json

    boards = []
    for draft_path, expected in DRAFTS:
        found = []
        for line in draft_path.read_text(encoding="utf-8").splitlines():
            if "data-widget=\"analysis-board\"" not in line or "data-moves=" not in line:
                continue
            eyebrow = re.search(r'data-eyebrow="([^"]+)"', line).group(1)
            moves = re.search(r'data-moves="([^"]+)"', line).group(1).split()
            # Browser-accurate captions: single-quoted attribute ends at next '
            start = line.index("data-captions='") + len("data-captions='")
            captions_raw = line[start:line.index("'", start)]
            captions = json.loads(captions_raw)
            found.append((eyebrow, moves, captions, draft_path.name))
        assert len(found) == expected, f"{draft_path.name}: expected {expected} boards, found {len(found)}"
        boards.extend(found)

    failures = []
    for eyebrow, moves, captions, draft_name in boards:
        is_main = draft_name == "gambits-traps-and-quick-mates.md"
        num = eyebrow.split(".")[0]
        board = chess.Board()
        for token in moves:
            try:
                move = board.parse_san(token)
            except ValueError as exc:
                failures.append(f"{eyebrow}: illegal {token}: {exc}")
                break
            canonical = board.san(move)
            if canonical != token:
                failures.append(f"{eyebrow}: notation {token} should be {canonical}")
            board.push(move)
        else:
            if len(captions) != len(moves) + 1:
                failures.append(f"{eyebrow}: {len(captions)} captions for {len(moves)} moves")
            if not (is_main and num in MATERIAL_TRAPS) and not board.is_checkmate():
                failures.append(f"{eyebrow}: should end in checkmate")
            if is_main and num in MATERIAL_TRAPS and board.is_checkmate():
                failures.append(f"{eyebrow}: material trap should not claim mate")
            if is_main and num in MATERIAL:
                material = sum(
                    VALUE[p.piece_type] if p.color == chess.WHITE else -VALUE[p.piece_type]
                    for p in board.piece_map().values()
                )
                if material != MATERIAL[num]:
                    failures.append(f"{eyebrow}: final material {material}, expected {MATERIAL[num]}")
            # Caption-vs-position: every "piece on square" named in the
            # final caption must actually be that piece in the final
            # position. This catches captions like "covered by the bishop
            # on c4" written after that bishop was captured.
            final_caption = captions[-1].lower()
            named = re.findall(r"(bishop|knight|rook|queen|king|pawn) on ([a-h][1-8])", final_caption)
            named += [(piece, sq) for sq, piece in re.findall(r"([a-h][1-8]) (pawn|bishop|knight|rook|queen|king)\b", final_caption)]
            type_of = {"pawn": chess.PAWN, "knight": chess.KNIGHT, "bishop": chess.BISHOP, "rook": chess.ROOK, "queen": chess.QUEEN, "king": chess.KING}
            for piece_name, square_name in named:
                piece = board.piece_at(chess.parse_square(square_name))
                if piece is None or piece.piece_type != type_of[piece_name]:
                    found = piece.symbol() if piece else "empty"
                    failures.append(f"{eyebrow}: caption names {piece_name} on {square_name}, final position has {found}")
            # Defender / flight-square claims (mating boards only): compute
            # the mating piece's square and the squares it and its defenders
            # really cover with python-chess, and check every claim.
            if board.is_checkmate():
                last = board.peek()
                mate_sq = last.to_square
                attacker_color = not board.turn
                # "covered/defended/protected by the bishop on f7" — that
                # piece must actually attack the mating square.
                for piece_name, sq_name in re.findall(
                    r"(?:covered|defended|protected) by the (\w+) on ([a-h][1-8])", final_caption
                ):
                    sq = chess.parse_square(sq_name)
                    if mate_sq not in board.attacks(sq):
                        failures.append(f"{eyebrow}: caption says {piece_name} on {sq_name} covers the mating square, it does not")
                # "the rook on d1 covers d7 and d8" — flight-square claims.
                for _piece, sq_name, rest in re.findall(r"(\w+) on ([a-h][1-8])(?:, which also)? covers ([^.,;]+)", final_caption):
                    sq = chess.parse_square(sq_name)
                    for target_name in re.findall(r"[a-h][1-8]", rest):
                        if chess.parse_square(target_name) not in board.attacks(sq):
                            failures.append(f"{eyebrow}: caption says {sq_name} covers {target_name}, it does not")
                # "the queen covers f7" / "covers d1 and d2" — mating piece.
                for piece_name, rest in re.findall(r"(?:^|[.;,] )(?:the )?(queen|bishop|rook|knight|king|pawn) covers ([^.,;]+)", final_caption):
                    if type_of[piece_name] == board.piece_at(mate_sq).piece_type:
                        for target_name in re.findall(r"[a-h][1-8]", rest):
                            if chess.parse_square(target_name) not in board.attacks(mate_sq):
                                failures.append(f"{eyebrow}: caption says the mating {piece_name} covers {target_name}, it does not")
                # "Nothing can take/reach the mating piece" — enemy must have
                # no attacker on the mating square.
                if re.search(r"nothing can (take|reach|capture)", final_caption):
                    if board.attackers(board.turn, mate_sq):
                        failures.append(f"{eyebrow}: caption says nothing can take the mating piece, but it is attacked")

    if failures:
        print("\n".join(failures))
        return 1
    print(f"OK: {len(boards)} boards verified with python-chess (exact SAN, mates, material)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
