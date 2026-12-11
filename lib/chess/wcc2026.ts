// FIDE World Chess Championship 2026 — match data for the live article.
// Pure and framework-free so node --test can exercise it; the React viewer
// (components/blog/widgets/WccGameViewer.tsx) owns the Chess instance.
//
// To add a finished game: append its SAN list (validated by the test suite
// against chess.js), set result/opening/summary, and re-run the publish
// script. Upcoming games stay result:null with an empty moves list.

export type GameResult = '1-0' | '0-1' | '1/2-1/2';

export interface WccGame {
  n: number;
  date: string; // e.g. 'Tue 24 Nov'
  dateISO: string; // '2026-11-24' — games start 15:00 Geneva = 14:00 UTC
  white: 'Gukesh' | 'Sindarov';
  black: 'Gukesh' | 'Sindarov';
  result: GameResult | null; // null = not yet played
  eco: string;
  opening: string;
  summary: string;
  /** Final position (FEN) once played — used by the OG share card. */
  finalFen?: string;
  /** Sparse notes keyed by half-move index (1 = after White's first move). */
  keyMoments: Record<number, string>;
  moves: string[]; // SAN, in play order
}

/** Gold + neutrals only, so this article drops the site's rainbow section accents. */
export const WCC_SECTION_ACCENTS = ['#e5c07b', '#9aa0a3', '#e8e6df', '#7d8590'] as const;

export const WCC = {
  title: 'Gukesh vs Sindarov — World Chess Championship 2026',
  venue: 'Geneva, Switzerland',
  dates: '24 November – 12 December 2026',
  format: '14 classical games · first to 7½ points · tiebreaks 12 Dec if 7–7',
  timeControl: '120 min / 40 moves, then 30 min to finish, +30 sec per move from move 41',
  champion: { name: 'Gukesh Dommaraju', short: 'Gukesh', country: 'India', elo: 2710 },
  challenger: { name: 'Javokhir Sindarov', short: 'Sindarov', country: 'Uzbekistan', elo: 2782 },
  source: 'Moves: The Week in Chess PGN (wch26.pgn), cross-checked ChessBase / Chess.com reports',
} as const;

export const WCC_GAMES: WccGame[] = [
  {
    n: 1,
    date: 'Tue 24 Nov',
    dateISO: '2026-11-24',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    finalFen: 'r2r2k1/1pp2p2/2n4B/2p4R/2P3P1/1PbN3P/8/3R2K1 w - - 13 39',
    eco: 'C67',
    opening: 'Ruy Lopez — Berlin Defence, Open Variation',
    summary:
      'Sindarov opened 1.e4 and Gukesh went straight for the Berlin, the champion’s most trusted drawing weapon at this level. Queens came off by move 8, and the game settled into the famous Berlin endgame: White with the healthier pawn structure, Black with the bishop pair and no weaknesses. The sharpest moment was Sindarov’s 26.f5 break, which dragged Gukesh’s king out to f6 — but the champion gave back the exchange of blows precisely and steered into a same-coloured-bishop ending. From move 33 the rooks repeated — Rg5+, Rh5, Rg5+ — and hands were shaken on move 38. A well-played, promising start: nobody blinked.',
    keyMoments: {
      15: 'The Berlin endgame in full: queens off, White owns the structure, Black owns the bishops.',
      51: '26.f5! Sindarov breaks. The g-pawn falls and Gukesh’s king is pulled into the open on f6.',
      63: '32.Bxh6+! The bishop grabs a pawn with check — the start of the rook repetition that ends it.',
      76: 'Repetition agreed. Rook checks on g5 and h5 leave Black no way to make progress either.',
    },
    moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Nd6","Bxc6","dxc6","dxe5","Nf5","Qxd8+","Kxd8","Rd1+","Ke8","Nc3","Ne7","h3","Ng6","Be3","Be7","Ne4","Bd7","c4","a5","Rd2","a4","Rad1","Be6","b3","Bb4","Re2","h6","Ng3","c5","Nh5","Rg8","g4","Ke7","Ne1","axb3","axb3","Nxe5","f4","g6","Ng3","Nc6","f5","gxf5","Nxf5+","Kf6","Rf2","Rgd8","Nd3","Bxf5","Rxf5+","Kg7","Rh5","Bc3","Bxh6+","Kg8","Rg5+","Kh7","Rh5","Kg8","Rg5+","Kh7","Rh5","Kg8","Rg5+","Kh7","Rh5","Kg8"],
  },
  {
    n: 2,
    date: 'Wed 25 Nov',
    dateISO: '2026-11-25',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '1/2-1/2',
    finalFen: '2rqbrk1/pp2b1pp/4pn2/2pp1p2/P2P4/2PBPPB1/1P1NQ1PP/R4RK1 w - - 9 21',
    eco: 'D02',
    opening: 'Queen’s Pawn Game — London System',
    summary:
      'Gukesh’s first White game was the quietest of the match so far. He chose the London System — Bf4, e3, c3 — and Sindarov met it with the most solid recipe available: ...c5, ...Nc6, and an early trade on e5 that drained the position of tension. Gukesh probed with 10.a4 and 13.Ra1, but Sindarov’s preparation held firm; from move 15 the bishops and knights began a short dance — Bg3, ...Nf6, Be5, ...Nd7 — and after the same position appeared for the third time the draw was agreed on move 20. Twenty moves, no risks taken. Gukesh keeps his powder dry; Sindarov will be happy to have neutralised White so easily.',
    keyMoments: {
      5: 'The London bishop arrives on f4. Solid, system-based chess from the champion.',
      17: '9.Bxe5 — the trade that defines the game. Pieces come off and the position flattens.',
      30: '15...f5 — the one moment of ambition. Black grabs space; White immediately challenges it with f3.',
      40: 'Threefold repetition. Bg3/Be5 against ...Nf6/...Nd7 — neither side can improve.',
    },
    moves: ["d4","d5","Nf3","Nf6","Bf4","c5","e3","e6","Nbd2","Nc6","c3","Be7","Ne5","Qb6","Rb1","Nxe5","Bxe5","Bd7","a4","O-O","Bd3","Qd8","O-O","Rc8","Ra1","Be8","Qe2","Nd7","Bg3","f5","f3","Nf6","Be5","Nd7","Bg3","Nf6","Be5","Nd7","Bg3","Nf6"],
  },
  {
    n: 3,
    date: 'Thu 26 Nov',
    dateISO: '2026-11-26',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    finalFen: '8/8/b7/2p4p/P6P/2Kp1k2/3B4/8 w - - 11 61',
    eco: 'C67',
    opening: 'Ruy Lopez — Berlin Defence, Rio de Janeiro Variation',
    summary:
      'The first real fight of the match. Sindarov repeated his Ruy Lopez, and this time Gukesh deviated first: 5...Be7, the Rio de Janeiro Variation — a rare old line Korchnoi once used against Karpov in a world title match. Gukesh rattled off his preparation and built a 50-minute clock lead while Sindarov burned time finding 12.Nc3 and 14.a3 over the board. Queens were traded anyway, but Black’s active king march (...Kd7, ...Ke6, ...Kf5) and the ...d4 break kept the pressure on. Sindarov reached move 40 with seconds to spare, then defended a pawn-down bishop ending for twenty more moves, threading Bd2–Bg5–Bd2 until Gukesh accepted the repetition on move 60. Three games, three draws — but this one showed both players’ preparation and nerves.',
    keyMoments: {
      10: '5...Be7! The Rio de Janeiro Variation — Gukesh’s prepared surprise, last seen at this level in Karpov–Korchnoi 1981.',
      22: '11...d5 strikes the centre the moment the queens are about to trade.',
      43: '22.Nc5+! Sindarov trades into a bishop ending a pawn down but with activity — the practical choice.',
      68: '34...d4! The break. Black’s pawn runs and White must give back material to stop it.',
      84: '42...f5+! Gukesh sacrifices the exchange of pawns to activate his rook — the last winning attempt.',
      120: 'Repetition in the bishop ending. Sixty moves, and the match stays level at 1½–1½.',
    },
    moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Be7","Qe2","Nd6","Bxc6","bxc6","dxe5","Nf5","Qe4","g6","Nd4","Nxd4","Qxd4","d5","Nc3","Be6","Na4","Qb8","a3","Qb5","Be3","Qc4","b3","Qxd4","Bxd4","Bf5","Ra2","a5","f3","h5","Re1","g5","c3","Kd7","Nc5+","Bxc5","Bxc5","Rhb8","b4","axb4","cxb4","Ra4","Raa1","Ke6","Bd4","Bd3","Re3","Bc4","f4","gxf4","Rf3","Rba8","h3","Kf5","g3","Ke6","Kg2","c5","Bxc5","d4","Rxf4","Bd5+","Kf2","d3","b5","Rxf4+","gxf4","Bc4","Bb4","Bxb5","Rc1","c6","Ke3","Rg8","Ke4","f5+","exf6","Rg2","Bc3","Re2+","Kf3","c5","Re1","Bc6+","Kg3","Rxe1","f5+","Kxf5","Bxe1","Kxf6","Kf4","Ke6","Ke3","Bb5","a4","Ba6","Kd2","Ke5","Bf2","Kf4","h4","Kg4","Kc3","Kf3","Be1","Ke2","Bd2","Kf3","Bg5","Ke2","Bd2","Kf3"],
  },
  {
    n: 4,
    date: 'Sat 28 Nov',
    dateISO: '2026-11-28',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '1/2-1/2',
    finalFen: '2Q2k2/6pp/p4q2/Pp6/8/6PP/5P2/6K1 b - - 10 34',
    eco: 'C43',
    opening: 'Petrov’s Defence — Modern Attack, Symmetrical Variation',
    summary:
      'Sindarov changed weapons: after two Berlins he answered 1.e4 with the Petrov, and Gukesh went for the Modern Attack — 3.d4 Nxe4 4.dxe5 d5. The champion’s 5.Be2 took Sindarov out of his preparation (eighteen minutes over 5...Nc6), and 9.Qb1 was the idea of the day, the queen stepping back before the queenside commits. Sindarov never blinked: ...Be6, ...Qc8, castles, and when Gukesh opened the centre — 13...f6 14.exf6 Bxf6 — the trades came in a rush. Bishops off on d4, rooks off by move 23, the last bishops by move 27. What remained was a level queen ending where the checks Qc8+ and Qb7+ could be neither escaped nor converted, and the repetition landed on move 34. Four games, four draws: Gukesh’s two White games so far have lasted 20 and 34 moves, and the quiet pressure of this match is that Sindarov has not yet been made to suffer with Black.',
    keyMoments: {
      9: '5.Be2 — Gukesh takes Sindarov out of his Petrov preparation: eighteen minutes over the reply.',
      17: '9.Qb1! The idea of the day. The queen steps back to b1, keeping every queenside option open.',
      27: '14.exf6 — Gukesh opens the centre; bishop trades on d4 follow and the tension drains away.',
      45: '23.Qxe1 — the last rook leaves the board. A queen ending is all that remains.',
      55: '28.Qxc7 — a pawn each way (Black took d4 in return), and the checking sequence begins.',
      67: 'Repetition. Qc8+ and Qb7+ can be neither escaped nor converted — draw, and 2–2.',
    },
    moves: ["e4","e5","Nf3","Nf6","d4","Nxe4","dxe5","d5","Be2","Nc6","O-O","a6","Nc3","Be6","Be3","Be7","Qb1","Nxc3","bxc3","Qc8","a4","b6","h3","O-O","Re1","f6","exf6","Bxf6","Nd4","Nxd4","Bxd4","Qd7","a5","b5","Qb4","Bf5","Bf3","Bxd4","cxd4","Rae8","Rxe8","Rxe8","Re1","Rxe1+","Qxe1","Bxc2","Bxd5+","Kf8","Qb4+","Qe7","Qc3","Be4","Bxe4","Qxe4","Qxc7","Qxd4","g3","Qf6","Qc8+","Kf7","Qb7+","Kf8","Qc8+","Kf7","Qb7+","Kf8","Qc8+"],
  },
  {
    n: 5,
    date: 'Sun 29 Nov',
    dateISO: '2026-11-29',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1-0',
    finalFen: '7k/4P1R1/7P/1p3p2/2p5/2P3K1/4r3/8 b - - 0 47',
    eco: 'A07',
    opening: 'Réti — King’s Indian Attack, Barcza System',
    summary:
      'First blood. Sindarov changed tack — 1.Nf3 and a King’s Indian Attack instead of a third Berlin test — and for thirty moves the game was the quietest kind of equal: bishops traded, a pawn storm (h4–h5–h6) gave White a hook on the kingside, and Gukesh held everything with room to spare. The match turned on one move. Short of time, Gukesh offered a queen trade with 31...Qd2 — a blunder: after 32.Qxd2 Rxd2 the rook ending favours White everywhere, with the h6-pawn a permanent splinter and the black king cut off. Sindarov converted like a veteran: 34.Ra8+ and 35.Rh8 collected the h7-pawn, 39.f5! smashed the kingside open, and after 40.g6 he had two connected passed pawns rolling. Gukesh resigned after 47.e7, with the e-pawn unstoppable. Four draws, then the challenger strikes first: 3–2, and the champion must now chase the match.',
    keyMoments: {
      39: '20.Nd5! The tactical shot of the middlegame: the knight cannot be taken without opening lines against Black’s king.',
      49: '25.h6 — the splinter lands. Black’s kingside will feel this pawn for the rest of the game.',
      62: '31...Qd2?? The blunder that decides the match’s first game. The queen trade walks into a lost rook ending.',
      69: '35.Rh8 — Sindarov collects the h7-pawn and the ending is a matter of technique.',
      77: '39.f5! The breakthrough: the kingside cracks and the passed pawns start rolling.',
      93: '47.e7 — Gukesh resigns. The e-pawn cannot be stopped, and first blood goes to the challenger: 3–2.',
    },
    moves: ["Nf3","d5","g3","Nf6","Bg2","c5","O-O","g6","d3","Bg7","Nbd2","O-O","e4","Nc6","c3","dxe4","dxe4","Qc7","Qe2","Rd8","Nc4","b5","Bf4","Qb7","e5","Nd5","Ne3","Be6","Rfd1","Nxf4","gxf4","Bh6","Ng5","Bxg5","fxg5","Qb6","h4","c4","Nd5","Bxd5","Bxd5","e6","Bg2","Qc5","h5","Rac8","Bxc6","Qxc6","h6","Kf8","Kh2","Ke8","Qe3","a6","Kg3","Rd5","Rxd5","Qxd5","a4","Rd8","f3","Qd2","Qxd2","Rxd2","axb5","axb5","Ra8+","Ke7","Rh8","Rd8","Rxh7","Rb8","f4","Rd8","Rg7","Kf8","f5","gxf5","g6","fxg6","Rxg6","Kf7","Rf6+","Kg8","Rxe6","Rd2","Re7","Rxb2","e6","Re2","Rg7+","Kh8","e7"],
  },
  {
    n: 6,
    date: 'Mon 30 Nov',
    dateISO: '2026-11-30',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '0-1',
    finalFen: '2r3k1/pp2p1bp/6p1/3b4/2qpNBQ1/P7/1nP1RPPP/2K4R w - - 0 26',
    eco: 'B27',
    opening: 'Sicilian Defence — Hyperaccelerated Dragon, Hungarian Variation',
    summary:
      'A brilliancy, and a crisis. Needing a win with White, Gukesh met the match’s first Sicilian: Sindarov’s Hyperaccelerated Dragon, with the queen recapture 4.Qxd4 and opposite-side castling after 10.O-O-O. Gukesh again fell behind on the clock — nearly 25 minutes over 11.exf6 — and on move 13 Sindarov played the move of the match so far: 13...Rxf3!, a pure positional exchange sacrifice with no forced win behind it, just lasting pressure against White’s exposed king. Gukesh could never quite untangle. At move 19 Sindarov could have forced a draw by repetition and protected his lead; sensing White’s time trouble, he played on with 19...Na5 instead. The pressure told: 23.Qg4?? was the losing blunder, and Sindarov found 23...Na4! in just over a minute. After 24...Naxb2 the knights swarmed the b2-pawn, and following 25.Bxc4 Qxc4 Gukesh resigned — beaten in 25 moves with White. Two wins in two days: Sindarov leads 4–2 going into the rest day, and the champion needs 5½ points from the last eight games just to reach 7½.',
    keyMoments: {
      19: '10.O-O-O — opposite-side castling. With a point to chase, Gukesh chooses the sharpest possible structure.',
      21: '11.exf6 — played after nearly 25 minutes of thought. Gukesh is already deep in the clock hole that shapes this game.',
      26: '13...Rxf3! The exchange sacrifice — rook for knight, no forced line, just a permanently exposed white king. The move of the match so far.',
      38: '19...Na5! Sindarov declines the repetition draw that would protect his lead and plays for the win, sensing Gukesh’s time trouble.',
      45: '23.Qg4?? The losing blunder, played short of time. The queen steps into the knights’ range.',
      46: '23...Na4! Found in just over a minute. Both black knights now converge on b2.',
      48: '24...Naxb2 — the swarm lands. White’s king has no shelter left.',
      50: '25...Qxc4 — Gukesh resigns. A 25-move win with Black, and Sindarov leads 4–2.',
    },
    moves: ["e4","c5","Nf3","g6","d4","cxd4","Qxd4","Nf6","e5","Nc6","Qa4","Nd5","Bd2","Bg7","Nc3","Nb6","Qf4","O-O","O-O-O","f6","exf6","Rxf6","Qg3","d5","Be3","Rxf3","Qxf3","d4","Ne4","Be6","Bf4","Bd5","a3","Qd7","Nc5","Qc8","Ne4","Na5","Bd3","Qc6","Qe2","Nac4","Rde1","Rc8","Qg4","Na4","Re2","Naxb2","Bxc4","Qxc4"],
  },
  {
    n: 7,
    date: 'Wed 2 Dec',
    dateISO: '2026-12-02',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    finalFen: '8/5k2/2R5/p7/4Rn2/P7/KPP2r2/7r w - - 6 49',
    eco: 'C01',
    opening: 'French Defence — Exchange Variation',
    summary:
      'The bleeding stops, barely. Gukesh dusted off the French Defence for the first time in a classical game since 2023 and steered off the main lines at once (4...Nc6, 5...Nge7); Sindarov, surprised, took the solid Exchange Variation. For once it was the champion pressing: queenside castling from both, Black’s rook grabbing the e-file, and a passed f-pawn that ran to f2 and dragged Sindarov down to his last seconds. But the challenger’s defence was exact — he gave up his bishop to eliminate Black’s last pawns, and once nothing but rooks and a knight remained, the moves repeated: Re4, Nf4, draw on move 48. Gukesh proved he can still push with Black; Sindarov proved he can suffer without breaking. Seven games left, and the lead is still two points: 4½–2½.',
    keyMoments: {
      8: '4...Nc6 — Gukesh deviates from the main lines immediately, in his first classical French since 2023.',
      38: '19...Nxe5 — the trade that defines the game: Black keeps the pressure, White keeps the balance.',
      65: '33.Rxg6 — Sindarov gives up the bishop to wipe out Black’s pawns: the practical drawing mechanism.',
      80: '40...f3! The f-pawn reaches f2 with White’s clock in single digits — the last real scare of the game.',
      96: '48...Nf4 — repetition agreed. Sindarov held with seconds to spare; the lead stays two points.',
    },
    moves: ["e4","e6","d4","d5","exd5","exd5","Nf3","Nc6","Nc3","Nge7","h3","Ng6","a3","Bf5","Bd3","Qd7","Qe2+","Be7","Be3","O-O-O","O-O-O","h5","Bxf5","Qxf5","Qd3","Qd7","Kb1","h4","Rde1","Bf6","Nh2","Nf8","Ng4","Be7","f4","f5","Ne5","Nxe5","fxe5","g6","Ne2","Qc6","Reg1","Qc4","Qxc4","dxc4","g4","hxg3","Rxg3","Rh4","Rf1","c5","dxc5","Rd5","e6","Re5","Nc3","a6","Ka2","Kd8","Rd1+","Ke8","Nd5","Nxe6","Rxg6","Rxh3","Bg1","Rh1","Rg8+","Bf8","Rg2","f4","Nf6+","Kf7","Nd7","Rf5","Nxf8","Nxf8","Rg4","f3","Rdd4","f2","Bxf2","Rxf2","Rxc4","Ne6","c6","bxc6","Rxc6","a5","Re4","Nf4","Rec4","Ne6","Re4","Nf4"],
  },
  {
    n: 8,
    date: 'Thu 3 Dec',
    dateISO: '2026-12-03',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '1/2-1/2',
    finalFen: '6B1/2b4p/5kp1/p4p2/Pp3P2/1P3K1P/8/8 b - - 3 41',
    eco: 'A30',
    opening: 'English Opening — Symmetrical Variation',
    summary:
      'The surprise that wasn’t. Gukesh opened 1.c4 for the first time in the match, with 2.b3 aiming for fresh positions — and Sindarov equalised almost immediately, indeed ending up the only one with chances. The symmetry broke at move 5: 5...Bxf3 provoked 6.exf3, leaving White doubled f-pawns but the bishop pair. Gukesh’s 10.d4 break was met by 12...d5, after a long think he castled queenside (14.O-O-O) straight into 14...Rac8+, and the queens came off two moves later. A tactical flurry — 17...Nc3+ 18.Bxc3 Bxc3 — left each side a bishop and two rooks, and the rooks followed the queens off the board, the last pair traded on move 31. Sindarov even pocketed a pawn with 33...Bxf2, but with bishops on opposite colours there was never a way through: the bishop shuttled Bg8–Bc4–Bg8 and the draw was agreed on move 41, inside three hours. Another White game spent: Sindarov leads 5–3 with six games left, needs just 2½ more points for the title, and Gukesh must score 4½ from those six simply to reach 7½.',
    keyMoments: {
      10: '5...Bxf3 — the symmetry breaks. Sindarov gives White doubled f-pawns and takes the bishop pair in exchange.',
      24: '12...d5 — equalised. Black strikes the centre the moment White’s d4 break invites it; Gukesh’s surprise has yielded nothing.',
      27: '14.O-O-O — after a long think, Gukesh castles queenside chasing complications, and 14...Rac8+ arrives at once on the open c-file.',
      34: '17...Nc3+! The tactical jab: the knight cannot really be taken comfortably, and 18.Bxc3 Bxc3 fixes the bishop-and-rooks ending.',
      61: '31.Rxc5 — the last rooks leave the board. Only opposite-coloured bishops remain.',
      66: '33...Bxf2 — Sindarov wins a pawn, and it changes nothing: opposite-coloured bishops are the great leveller.',
      81: '41.Bg8 — the bishop shuttles and the draw is agreed. Sindarov leads 5–3.',
    },
    moves: ["c4","c5","b3","b6","Bb2","Bb7","Nf3","Nf6","g3","Bxf3","exf3","Nc6","Bg2","g6","Na3","Bg7","Nc2","O-O","d4","cxd4","Nxd4","Nxd4","Qxd4","d5","cxd5","Qxd5","O-O-O","Rac8+","Kb1","Rfd8","Qxd5","Nxd5","f4","Nc3+","Bxc3","Bxc3","Bb7","Rb8","Bf3","e6","Kc2","Bd4","Rd2","Rbc8+","Kb1","Bc3","Rxd8+","Rxd8","Rc1","Bb4","Rc2","Ba3","Re2","Rc8","Rc2","Rc5","h3","Kg7","g4","f5","Rxc5","Bxc5","gxf5","exf5","Kc2","Bxf2","Kd3","Bc5","Bd5","b5","a4","b4","Ke2","Bd6","Kf3","Kf6","Bg8","a5","Bc4","Bc7","Bg8"],
  },
  {
    n: 9,
    date: 'Fri 4 Dec',
    dateISO: '2026-12-04',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    finalFen: 'r7/4k3/4n1p1/4b3/1P6/p2RBP2/N1K5/8 b - - 7 41',
    eco: 'B06',
    opening: 'Modern Defence (Robatsch)',
    summary:
      'The one that got away. Gukesh’s second Black surprise in a row — the Modern Defence, 1.e4 g6 — produced the messiest game of the match: Sindarov answered with a full-blooded pawn storm (h4, g4, h5), castled long, and watched Gukesh answer in kind, his king walking to d7 in the middle of the board while the h-file ripped open and the rooks came off. Both clocks bled towards move 40, and out of the chaos Sindarov emerged with a winning position — then played the nervous 32.e5, the game’s one true blunder, and the win evaporated. The queens came off on move 35, the last pawns traded down to equal material, and after 41.Rd3 the draw was agreed. The engine’s scorecard tells the story of a scramble: Sindarov one blunder among four mistakes, Gukesh five inaccuracies and two mistakes of his own. A point let slip, but the arithmetic still favours the challenger: Sindarov leads 5½–3½, needs 2 points from the last five games to take the title, and Gukesh — still without a win in this match — needs 4 from five even to win outright.',
    keyMoments: {
      2: '1...g6 — the Modern Defence. Gukesh’s second Black surprise in a row after the French, and his most offbeat yet.',
      15: '8.g4 — Sindarov answers with the full pawn storm: h4 and g4 both hurled at Black’s fianchetto.',
      40: '20...Kd7 — the black king walks into the centre and stays there. This is not a game for the faint-hearted.',
      45: '23.Rxh8 — the h-file rips open and the first rooks come off; the position is pure chaos with both clocks sinking.',
      58: '29...a3 — Black’s a-pawn reaches the third rank, a thorn Sindarov must watch while he builds his own attack.',
      63: '32.e5? The nervous choice — the blunder that lets a winning position slip back to level. Queens come off three moves later.',
      69: '35.Qxc6+ — queens off, and with them White’s winning chances. Equal material, and the draw is only a formality away.',
      81: '41.Rd3 — draw agreed. Sindarov let a point slip, but leads 5½–3½ with five games to play.',
    },
    moves: ["e4","g6","d4","d6","Nc3","a6","Be3","Bg7","Qd2","b5","f3","Nd7","h4","h6","g4","Bb7","Nge2","c5","a3","Ngf6","Rh3","Nb6","Ng3","Qc7","O-O-O","b4","axb4","cxb4","Na2","a5","h5","Ba6","Bxa6","Rxa6","Qd3","Nc4","Kb1","a4","Rc1","Kd7","hxg6","fxg6","g5","hxg5","Rxh8","Bxh8","Nf1","Ra5","Bd2","Nh5","Bxb4","Ra8","Nd2","Nxd2+","Bxd2","Qb6","c3","a3","b4","e5","Bxg5","exd4","e5","dxe5","Qc4","Qe6","Qb5+","Qc6","Qxc6+","Kxc6","cxd4+","Kd6","dxe5+","Bxe5","Kc2","Ng7","Be3","Ne6","Rd1+","Ke7","Rd3"],
  },
  {
    n: 10,
    date: 'Sun 6 Dec',
    dateISO: '2026-12-06',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '1/2-1/2',
    finalFen: '4Q3/pp6/2nk4/3p4/P1p4R/2P5/KPq3P1/5B2 b - - 0 43',
    eco: 'C42',
    opening: 'Petrov’s Defence — Nimzovich Attack',
    summary:
      'Another White game spent. Sindarov repeated his Game 4 Petrov, Gukesh answered with the Nimzovich Attack (5.Nc3), castled long on move 9 and went hunting: h4, the queen touring c4–f4–g3–h2, and the sharp 17.Ng5, when Sindarov’s bishop grabbed the rook on d1 (17...Bxd1). Gukesh grabbed back the initiative and a pawn with 19.Nxh7, and after 22...Rxe3 the game became a race between White’s f-pawn — f4, f5, and finally 39.f6 — and Black’s counterplay against the white king. Sindarov’s king walked the queenside (…Ke7, …Kd7, …Kc7) while his queen reached c2; Gukesh’s rook and queen took f7, and after 42.Qxf7+ Kd6 43.Qxe8 the draw was agreed, Black’s queen guaranteeing perpetual counterplay. Four games left: Sindarov leads 6–4 and needs 1½ points for the title; Gukesh, still without a win, needs 3½ from four to win outright.',
    keyMoments: {
      9: '5.Nc3 — the Nimzovich Attack. The knights trade on c3 and White keeps a broad centre.',
      17: '9.O-O-O — Gukesh castles long and plays h4: needing a win, the champion wants a fight.',
      34: '17...Bxd1 — Sindarov’s bishop grabs the rook on d1; White recaptures and the tactics start.',
      37: '19.Nxh7! Gukesh grabs the h-pawn; after 20.Nxf6+ the bishop falls with check and material stays level.',
      44: '22...Rxe3 — Black’s rook takes the bishop on e3 and the position opens up, queens still on.',
      51: '26.f5 — the f-pawn starts its march: f4, f5 and later f6. It is White’s one clear plan.',
      65: '33.Rh7 — the rook lands on the seventh rank and f7 becomes the target.',
      77: '39.f6! The pawn finally breaks through; after …gxf6 the white queen heads for f7.',
      85: '43.Qxe8 — Gukesh takes the rook, but the black queen on c2 guarantees the draw. Sindarov leads 6–4.',
    },
    moves: ["e4","e5","Nf3","Nf6","Nxe5","d6","Nf3","Nxe4","Nc3","Nxc3","dxc3","Be7","Be3","Nc6","Qe2","O-O","O-O-O","Rb8","h4","Bg4","Qc4","Qd7","Qf4","Qf5","Qg3","Bh5","Bd3","Qg4","Qh2","Qa4","Kb1","Bf6","Ng5","Bxd1","Rxd1","Rfe8","Nxh7","Qxh4","Nxf6+","Qxf6","Rh1","Kf8","Qg3","Rxe3","Qxe3","Qe5","Be4","Re8","f4","Qe6","f5","Qe5","a4","Ke7","Qf3","Kd7","Bd5","Nd8","Bc4","c6","Bd3","Kc7","Qg4","d5","Rh7","c5","Ka2","c4","Bf1","Qe4","Qg3+","Kd7","Qf2","Qe1","Qf3","Qd2","f6","gxf6","Rh4","Nc6","Qxf6","Qxc2","Qxf7+","Kd6","Qxe8"],
  },
  {
    n: 11,
    date: 'Mon 7 Dec',
    dateISO: '2026-12-07',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '0-1',
    finalFen: '8/8/8/R5p1/5k2/p7/r7/6K1 w - - 2 69',
    eco: 'A07',
    opening: 'Réti Opening: King’s Indian Attack (Barcza System)',
    summary:
      'The champion finally wins — and with Black, in the longest game of the match. Sindarov opened with the Réti, and Gukesh answered with a novelty, 3...c6, a move that barely exists in the books for this position. What followed looked solid and quiet for a long time: the queens stayed on, the rooks doubled on the d-file, and nothing much happened until Sindarov, with the game still level, went for an unnecessary pawn sacrifice with the d-pawn push (32.d4 and 33.d5) that won him nothing and left him a pawn down in the rook endgame. From there Gukesh did what champions do in rook endgames: he took the d-pawn on move 46, then the a-pawn on move 55, and marched his own a-pawn down the board — 64...a4, 65...a3 — until Sindarov resigned after 68...Kf4, the black a-pawn unstoppable and the black king strolling in. Eleven games in, the match is suddenly alive: Sindarov leads 6–5 and needs 1½ points from the last three games to take the title; Gukesh needs 2½ — and now, at last, he knows he can beat this opponent.',
    keyMoments: {
      6: '3...c6 — the novelty. Gukesh sidesteps Sindarov’s Réti preparation with a move that barely exists in the books.',
      22: '11...g5 — Black starts his own kingside expansion. Neither side is sitting still.',
      65: '33.d5 — the pawn sacrifice. Sindarov pushes his d-pawn into the void; it wins him nothing and leaves him a pawn down in the endgame.',
      84: '42.Qxb7 — queens off at last, and the rook endgame is a pawn down for White. This is Gukesh’s territory now.',
      92: '46...Rxd6 — Black collects the d-pawn. The endgame grind begins in earnest.',
      110: '55...Rxa5 — and the a-pawn goes too. Two pawns down, White is playing for a miracle.',
      128: '64...a4 — the runner starts. Sindarov’s rook must stop it, and it cannot be everywhere at once.',
      136: '68...Kf4 — White resigns. The a-pawn is unstoppable, and Gukesh has his first win of the match.',
    },
    moves: ["Nf3","d5","g3","Nf6","Bg2","c6","d3","Bf5","O-O","Nbd7","Nc3","h6","Qe1","e5","e4","dxe4","Nxe4","Nxe4","dxe4","Be6","b3","g5","Qc3","f6","Be3","Bd6","Ne1","h5","h3","Bc7","Nd3","Bb6","b4","Bxe3","fxe3","Qe7","a4","O-O","a5","Rac8","Rfd1","Rc7","Nc5","Nxc5","bxc5","Rd8","Rd3","Rcd7","Rad1","Kf8","Kh2","Kg7","Qb4","Rxd3","cxd3","Qc7","Rd2","Rd7","Kg1","Rf7","Qc3","b6","d4","bxc5","d5","cxd5","exd5","Bd7","d6","Qc8","Bd5","Be6","Qc4","Bxd5","Qxd5","Rd7","g4","hxg4","hxg4","c4","Rh2","Qb7","Qxb7","Rxb7","Rc2","Kf7","Rxc4","Ke6","Rc6","Rd7","Kf2","Rxd6","Rc5","Rd5","Rc6+","Rd6","Rc5","e4","Ke2","a6","Ke1","Rd5","Rc6+","Rd6","Rc5","Kd7","Rc4","Rd5","Rxe4","Rxa5","Rd4+","Kc6","e4","Ra2","Kf1","a5","Rc4+","Kd6","Rd4+","Kc6","Rc4+","Kd6","Rd4+","Ke5","Rd5+","Kxe4","Rf5","a4","Rxf6","a3","Ra6","Kf3","Kg1","Kxg4","Ra5","Kf4"],
  },
  {
    n: 12,
    date: 'Tue 8 Dec',
    dateISO: '2026-12-08',
    white: 'Gukesh',
    black: 'Sindarov',
    result: '0-1',
    finalFen: '1k2r3/1p1brpR1/p2p4/2p4p/2P2b1P/1PPB1P2/P1K1qBQ1/7R w - - 2 34',
    eco: 'C42',
    opening: 'Petrov’s Defence — Nimzovich Attack',
    summary:
      'The birthday win that broke the champion. A day after his first loss of the match, Sindarov — 21 today — repeated his Game 10 Petrov, deviated first with the offbeat 6...Nc6, and let Gukesh come at him: queenside castling from both, h4 and g4 hurled at the black king. Gukesh kept forcing, Sindarov kept improving, and the momentum had already turned when the champion’s king started walking the wrong way — 25.Kc1, then 26.Kd2, out into the centre while Black’s rooks doubled on the e-file and the bishops took aim. The end was beautiful: after 33.Bf2 Sindarov played 33...Qe2+!, a queen sacrifice Gukesh could not accept and could not ignore, and the champion resigned on the spot. What Game 11 promised, Game 12 took away: Sindarov leads 7–5 and needs half a point from the last two games to take the title; Gukesh must win both.',
    keyMoments: {
      12: '6...Nc6 — Sindarov’s surprise. The offbeat knight move transposes back into the Game 10 structure, but on his terms.',
      26: '13...O-O-O — both kings end up on the queenside. Gukesh hurled h4 and g4 at Black anyway, playing for the win he needed.',
      49: '25.Kc1?! The king starts walking — away from its own pawn cover, towards the centre and Black’s rooks.',
      51: '26.Kd2?? One step too far. The king is out in the open, and Sindarov’s pieces converge on it from every side.',
      54: '27...Bf4+ — the bishop lands with check and the white king is driven back to c2, into the e-file rooks’ range.',
      66: '33...Qe2+! The queen sacrifice. Gukesh resigns at once — Sindarov wins on his 21st birthday and leads 7–5.',
    },
    moves: ["e4","e5","Nf3","Nf6","Nxe5","d6","Nf3","Nxe4","Nc3","Nxc3","dxc3","Nc6","Be3","Bf5","Qd5","Qd7","O-O-O","Be7","h4","a6","Kb1","h6","Re1","Be6","Qd2","O-O-O","Nd4","Nxd4","Bxd4","Rhg8","c4","h5","b3","g6","f3","Rde8","Qf2","Kb8","Be2","Qd8","g4","Bf6","Bd3","Bd7","Reg1","Bc6","Rh3","Qe7","Kc1","Qe6","Kd2","Be5","c3","Bf4+","Kc2","Re7","Rhh1","Rge8","gxh5","gxh5","Rg7","Bd7","Qg2","c5","Bf2","Qe2+"],
  },
  {
    n: 13,
    date: 'Thu 10 Dec',
    dateISO: '2026-12-10',
    white: 'Sindarov',
    black: 'Gukesh',
    result: '1/2-1/2',
    finalFen: '8/6k1/8/4b3/P3QPPp/1P5q/5K2/8 b - - 6 69',
    eco: 'B22',
    opening: 'Sicilian Defence — Alapin Variation',
    summary:
      'The draw that made a champion. Needing only half a point, Sindarov chose the quiet Alapin (2.c3) against Gukesh’s Sicilian — and still had to survive the most dangerous game of his life. Gukesh, who had to win with Black to keep the match alive, played on everything: he took the e5-pawn with 43...Qxe5, marched his d-pawn d4–d3–d2 and queened it on move 54 (54...d1=Q) — and watched it vanish at once, 55.Nxg5+ hxg5 56.Qxd1. What was left was a queen ending in which Sindarov was a bishop down and had to check his way home: 59.h4 opened the diagonal, the white queen gave check after check, and when Gukesh’s own checking cycle (…Qh3+, …Qg3+) could go no further the draw was agreed after 69.Kf2. Final score 7½–5½ with a game to spare: Javokhir Sindarov, 21 years old, is the new world chess champion, and Gukesh’s reign is over.',
    keyMoments: {
      3: '2.c3 — the Alapin. Needing only a draw for the title, Sindarov picks the quietest respectable fight against the Sicilian.',
      17: '9.Bxc6+ — White doubles Black’s c-pawns and settles in. The structure fight Gukesh must win at all costs begins.',
      84: '42...Qc3 — the black queen arrives and the e5-pawn is the target. Gukesh is pressing with everything he has.',
      86: '43...Qxe5 — the pawn falls. Black’s d-pawn now has a clear run, and the title hangs on whether it queens.',
      89: '45.Qd7! The queen protects the knight on d6 and eyes f7 — the cool defensive move that keeps White coordinated.',
      108: '54...d1=Q — the pawn queens! For one move Gukesh has a second queen and the game, and the match, are alive.',
      109: '55.Nxg5+! Gone at once. The knight gives itself up with check and the new queen cannot be kept.',
      111: '56.Qxd1 — White takes the promoted queen and the ending is queen against queen and bishop: holdable, with checks.',
      117: '59.h4! The break that gives White his own checks. From here Sindarov checks his way to safety.',
      137: '69.Kf2 — draw agreed. The checking cycle is exhausted, the half point is Sindarov’s, and so is the title: 7½–5½.',
    },
    moves: ["e4","c5","c3","Nf6","e5","Nd5","Nf3","Nc6","d4","d6","Bc4","Nb6","Bb5","cxd4","cxd4","a6","Bxc6+","bxc6","O-O","Bg4","h3","Bh5","Nc3","e6","Ne4","d5","Ng3","Bg6","Bg5","Qd7","Rc1","h6","Be3","Nc4","Qe2","Be7","b3","Nxe3","Qxe3","O-O","Ne2","Rfc8","Nf4","Bh7","Nd3","Bxd3","Qxd3","c5","dxc5","Bxc5","Rc2","Ba3","Rxc8+","Qxc8","g4","g6","Re1","a5","Kg2","Bf8","Re2","Ra7","Rc2","Rc7","Rxc7","Qxc7","Qb5","Bb4","Qe2","Kg7","Nd4","g5","Nb5","Qc6","a4","Kg8","Qf3","Bf8","Qe3","Bg7","Nd6","Qc7","Qe2","Qc3","Qb5","Qxe5","Qe8+","Kh7","Qd7","d4","Nxf7","Qe4+","Kg1","d3","Nd8","Qe1+","Kg2","d2","Nxe6","Qe4+","Kh2","Qe5+","Kg2","Qe4+","Kh2","Qe5+","Kg2","d1=Q","Nxg5+","hxg5","Qxd1","Qe4+","f3","Qd4","Qc2+","Kh6","h4","gxh4","Qc1+","Kh7","Qg5","Bf6","Qxa5","Be5","Qe1","Qb2+","Kf1","Qh2","Qe4+","Kg7","f4","Qh3+","Kf2","Qg3+","Kf1","Qh3+","Kf2"],
  },
  { n: 14, date: 'Fri 11 Dec', dateISO: '2026-12-11', white: 'Gukesh', black: 'Sindarov', result: null, eco: '', opening: 'Not played', summary: 'Not played. Sindarov clinched the title 7½–5½ in Game 13, so the last classical game was not needed — and neither were the rapid tiebreaks scheduled for 12 December.', keyMoments: {}, moves: [] },
];

export function playedGames(games: WccGame[] = WCC_GAMES): WccGame[] {
  return games.filter((g) => g.result !== null);
}

export function matchScore(games: WccGame[] = WCC_GAMES): { gukesh: number; sindarov: number } {
  let gukesh = 0;
  let sindarov = 0;
  for (const g of games) {
    if (!g.result) continue;
    if (g.result === '1/2-1/2') {
      gukesh += 0.5;
      sindarov += 0.5;
    } else if (g.result === '1-0') {
      if (g.white === 'Gukesh') gukesh += 1;
      else sindarov += 1;
    } else {
      if (g.black === 'Gukesh') gukesh += 1;
      else sindarov += 1;
    }
  }
  return { gukesh, sindarov };
}

/** The world champion once the match is decided (7½ points, or the leader after 14 games), else null. */
export function matchWinner(games: WccGame[] = WCC_GAMES): 'Gukesh' | 'Sindarov' | null {
  const s = matchScore(games);
  if (s.gukesh >= 7.5) return 'Gukesh';
  if (s.sindarov >= 7.5) return 'Sindarov';
  if (playedGames(games).length >= 14) {
    if (s.gukesh > s.sindarov) return 'Gukesh';
    if (s.sindarov > s.gukesh) return 'Sindarov';
  }
  return null;
}

/** The next game to be played, or null once the match is decided (Game 14 is never played after a Game 13 clinch). */
export function nextGame(games: WccGame[] = WCC_GAMES): WccGame | null {
  if (matchWinner(games) !== null) return null;
  return games.find((g) => g.result === null) ?? null;
}

export function gameByNumber(n: number, games: WccGame[] = WCC_GAMES): WccGame | null {
  return games.find((g) => g.n === n) ?? null;
}

/** Match score counting only games 1..n (the running score after that game). */
export function runningScoreAfter(n: number, games: WccGame[] = WCC_GAMES): { gukesh: number; sindarov: number } {
  return matchScore(games.filter((g) => g.n <= n));
}

/** Games start 15:00 in Geneva (CET, UTC+1 in Nov/Dec) = 14:00 UTC. */
export function gameStartUtc(g: WccGame): Date {
  return new Date(`${g.dateISO}T14:00:00Z`);
}

export function formatScore(n: number): string {
  return Number.isInteger(n) ? `${n}` : `${Math.floor(n)}½`;
}

export function resultLabel(g: WccGame): string {
  if (!g.result) return 'Upcoming';
  if (g.result === '1/2-1/2') return 'Draw';
  const winner = g.result === '1-0' ? g.white : g.black;
  return `${winner} wins`;
}

/** Full-move pairs for the move list: [{no, white, black?}, ...]. */
export function pairMoves(moves: string[]): { no: number; white: string; black?: string }[] {
  const out: { no: number; white: string; black?: string }[] = [];
  for (let i = 0; i < moves.length; i += 2) {
    out.push({ no: i / 2 + 1, white: moves[i], black: moves[i + 1] });
  }
  return out;
}

/** Plain-text PGN for copy/download. */
export function gamePgn(g: WccGame): string {
  const whiteFull = g.white === 'Gukesh' ? 'Gukesh, D' : 'Sindarov, Javokhir';
  const blackFull = g.black === 'Gukesh' ? 'Gukesh, D' : 'Sindarov, Javokhir';
  const head = [
    '[Event "FIDE World Chess Championship 2026"]',
    '[Site "Geneva SUI"]',
    `[Round "${g.n}"]`,
    `[White "${whiteFull}"]`,
    `[Black "${blackFull}"]`,
    `[Result "${g.result ?? '*'}"]`,
    g.eco ? `[ECO "${g.eco}"]` : '',
    `[Opening "${g.opening}"]`,
  ]
    .filter(Boolean)
    .join('\n');
  const body = pairMoves(g.moves)
    .map((p) => `${p.no}. ${p.white}${p.black ? ` ${p.black}` : ''}`)
    .join(' ');
  return `${head}\n\n${body} ${g.result ?? '*'}\n`;
}

// ---------------------------------------------------------------------------
// Title-odds model (model estimate, not a prediction) — exact, not Monte
// Carlo: walks every possible outcome of the remaining games (a tiny state
// space), so results are deterministic and identical on server and client.
//
// Per-game model (Elo):
//   diff = (whiteElo - blackElo) * gapShrink + whiteAdvantage
//   E    = 1 / (1 + 10^(-diff/400))            // White's expected score
//   pWin = E - drawRate/2, pDraw = drawRate, pLoss = rest
// Ratings are the November 2026 list (2710 vs 2782); gapShrink 0.5 trusts
// half the gap (match chess compresses gaps), draw rate 70%, +35 Elo for
// White. Tiebreak at 7-7: winner by Elo expected score on the shrunk gap.
// The uncertainty band re-runs the model trusting 25% and 100% of the gap.

export const ODDS_CONFIG = {
  ratings: { Gukesh: 2710, Sindarov: 2782 },
  gapShrink: 0.5,
  whiteAdvantage: 35,
  drawRate: 0.7,
  games: 14,
} as const;

export const ODDS_BAND = { low: 0.25, high: 1.0 } as const;

type OddsPlayer = 'Gukesh' | 'Sindarov';
const otherPlayer = (pl: OddsPlayer): OddsPlayer => (pl === 'Gukesh' ? 'Sindarov' : 'Gukesh');
const eloExpected = (diff: number) => 1 / (1 + Math.pow(10, -diff / 400));

function gameProbsExact(white: OddsPlayer, gapShrink: number): { whiteWin: number; draw: number; blackWin: number } {
  const black = otherPlayer(white);
  const diff = (ODDS_CONFIG.ratings[white] - ODDS_CONFIG.ratings[black]) * gapShrink + ODDS_CONFIG.whiteAdvantage;
  const e = eloExpected(diff);
  const d = ODDS_CONFIG.drawRate;
  const w = Math.min(Math.max(e - d / 2, 0.005), 1 - d - 0.005);
  return { whiteWin: w, draw: d, blackWin: 1 - d - w };
}

export interface TitleOdds {
  gukesh: number; // 0..1
  sindarov: number; // 0..1
  tiebreak: number; // chance the match reaches tiebreaks
}

/** Exact win probability given the games so far; unplayed games are modelled. */
export function matchOddsExact(games: WccGame[] = WCC_GAMES, gapShrink: number = ODDS_CONFIG.gapShrink): TitleOdds {
  // State key = Gukesh half-points; Sindarov half-points follow from games done.
  let dist = new Map<number, number>([[0, 1]]);
  const ordered = [...games].sort((a, b) => a.n - b.n);

  for (const game of ordered) {
    const next = new Map<number, number>();
    const add = (k: number, prob: number) => {
      if (prob > 0) next.set(k, (next.get(k) ?? 0) + prob);
    };
    const gWhite = game.white === 'Gukesh';
    let outcomes: [number, number][]; // [Gukesh half-points gained, probability]
    if (game.result) {
      const whiteHalf = game.result === '1-0' ? 2 : game.result === '0-1' ? 0 : 1;
      outcomes = [[gWhite ? whiteHalf : 2 - whiteHalf, 1]];
    } else {
      const probs = gameProbsExact(game.white, gapShrink);
      outcomes = gWhite
        ? [[2, probs.whiteWin], [1, probs.draw], [0, probs.blackWin]]
        : [[0, probs.whiteWin], [1, probs.draw], [2, probs.blackWin]];
    }
    for (const [g, prob] of dist) for (const [gain, pr] of outcomes) add(g + gain, prob * pr);
    dist = next;
  }

  const total = ODDS_CONFIG.games * 2;
  const tbGukesh = eloExpected((ODDS_CONFIG.ratings.Gukesh - ODDS_CONFIG.ratings.Sindarov) * gapShrink);
  let gukesh = 0;
  let sindarov = 0;
  let tiebreak = 0;
  for (const [g, prob] of dist) {
    const s = total - g;
    if (g > s) gukesh += prob;
    else if (s > g) sindarov += prob;
    else {
      tiebreak += prob;
      gukesh += prob * tbGukesh;
      sindarov += prob * (1 - tbGukesh);
    }
  }
  return { gukesh, sindarov, tiebreak };
}

/** Backwards-compatible name: current title odds (exact model). */
export function titleOdds(games: WccGame[] = WCC_GAMES): TitleOdds {
  return matchOddsExact(games);
}

export interface OddsHistoryPoint {
  label: string; // 'Start', 'G1', ...
  after: number; // games completed
  odds: TitleOdds;
  low: TitleOdds; // band edge: trust the rating gap less
  high: TitleOdds; // band edge: trust the rating gap fully
}

/** Odds before the match and after each completed game — the trend line. */
export function oddsHistory(games: WccGame[] = WCC_GAMES): OddsHistoryPoint[] {
  const ordered = [...games].sort((a, b) => a.n - b.n);
  const played = ordered.filter((g) => g.result !== null).length;
  const points: OddsHistoryPoint[] = [];
  for (let k = 0; k <= played; k++) {
    const snapshot = ordered.map((g) => (g.n <= k ? g : { ...g, result: null }));
    points.push({
      label: k === 0 ? 'Start' : `G${k}`,
      after: k,
      odds: matchOddsExact(snapshot),
      low: matchOddsExact(snapshot, ODDS_BAND.low),
      high: matchOddsExact(snapshot, ODDS_BAND.high),
    });
  }
  return points;
}


export function cumulativeScore(games: WccGame[] = WCC_GAMES): { afterGame: number; gukesh: number; sindarov: number }[] {
  const out = [{ afterGame: 0, gukesh: 0, sindarov: 0 }];
  let g = 0;
  let s = 0;
  for (const game of games) {
    if (!game.result) break;
    if (game.result === '1/2-1/2') {
      g += 0.5;
      s += 0.5;
    } else {
      const winner = game.result === '1-0' ? game.white : game.black;
      if (winner === 'Gukesh') g += 1;
      else s += 1;
    }
    out.push({ afterGame: game.n, gukesh: g, sindarov: s });
  }
  return out;
}
