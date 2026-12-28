export interface PythonCodeLine {
  lineNo: number;
  stage: 1 | 2 | 3 | 4;
  code: string;
}

export const PYTHON_LOVE_LETTER_TEXT =
  'Kalau aku bisa kasih kamu satu hal di ulang tahun ke-22 ini, aku pengen kamu lihat diri kamu lewat mata aku. Kamu hebat banget sudah resmi jadi Rima Maharani, S.Kep. dan sekarang terus berjuang di Profesi Ners menuju Ns. Rima Maharani, S.Kep. Mulai 06 Januari ini, hari lahir kamu juga resmi jadi anniversary kita berdua. Happy 22nd Birthday, Happy Graduation, & Happy Anniversary, Rima.';

export const PYTHON_CODE_LINES: PythonCodeLine[] = [
  { lineNo: 1, stage: 1, code: '# coded a love letter in Python for Rima Maharani, S.Kep.' },
  { lineNo: 2, stage: 1, code: 'from heart import Seal, PaperNote, Rose3D, BirthdayCake' },
  { lineNo: 3, stage: 1, code: '' },
  { lineNo: 4, stage: 1, code: 'def love_letter_for_rima():' },
  { lineNo: 5, stage: 1, code: '    recipient = "Rima Maharani, S.Kep."' },
  { lineNo: 6, stage: 1, code: '    future_title = "Ns. Rima Maharani, S.Kep."' },
  { lineNo: 7, stage: 1, code: '    birthday_age = 22' },
  { lineNo: 8, stage: 1, code: '    special_date = "06 Januari"  # Birthday + Anniversary' },
  { lineNo: 9, stage: 1, code: '    envelope = Seal.create_ascii_envelope(heart="crimson")' },
  { lineNo: 10, stage: 1, code: '    envelope.wait_for_click(prompt="tap the heart seal")' },
  { lineNo: 11, stage: 2, code: '' },
  { lineNo: 12, stage: 2, code: '    # Stage 2: Unseal heart & type love note' },
  { lineNo: 13, stage: 2, code: '    envelope.break_seal_into_particles(glow=True)' },
  { lineNo: 14, stage: 2, code: '    note = PaperNote(to=recipient, age=birthday_age)' },
  { lineNo: 15, stage: 2, code: '    note.typewrite(f"Happy {birthday_age}nd Birthday & Anniversary, Rima!")' },
  { lineNo: 16, stage: 2, code: '    note.cheer(f"Semangat Profesi Ners menuju {future_title}!")' },
  { lineNo: 17, stage: 2, code: '    note.sign("Selalu sayang kamu, Denny", date=special_date)' },
  { lineNo: 18, stage: 3, code: '' },
  { lineNo: 19, stage: 3, code: '    # Stage 3: Single-stem 3D Micro-ASCII Rose (Zoom + Orbit 360)' },
  { lineNo: 20, stage: 3, code: '    rose = Rose3D.sculpt(glyphs="iloveyourima", theme="crimson")' },
  { lineNo: 21, stage: 3, code: '    rose.add_calyx_stem_and_leaves(color="emerald")' },
  { lineNo: 22, stage: 3, code: '    rose.enable_pinch_zoom(min_dist=1.05, max_dist=6.2)' },
  { lineNo: 23, stage: 4, code: '' },
  { lineNo: 24, stage: 4, code: '    # Stage 4: Interactive ASCII Birthday Cake 22 (rub to blow)' },
  { lineNo: 25, stage: 4, code: '    cake = BirthdayCake.ascii(age=birthday_age, for_whom=recipient)' },
  { lineNo: 26, stage: 4, code: '    cake.on_rub_candles(emit_wind=True, blow_out=True)' },
  { lineNo: 27, stage: 4, code: '    return cake.make_a_wish("Yours forever, Denny")' },
  { lineNo: 28, stage: 4, code: '' },
  { lineNo: 29, stage: 4, code: 'love_letter_for_rima()' },
];

export const ASCII_ENVELOPE_SEALED = [
  '  +--------------------------------------------+',
  '  |\\                                          /|',
  '  | \\                                        / |',
  '  |  \\                                      /  |',
  '  |   \\            for Rima, S.Kep.        /   |',
  '  |    \\                                  /    |',
  '  |     \\             .::. .::.          /     |',
  '  |      \\           :::::::::::        /      |',
  '  |       \\          `:::::::::`       /       |',
  '  |        \\           `:::::`        /        |',
  '  |         \\            `:`         /         |',
  '  |          +----------------------+          |',
  '  |        /                          \\        |',
  '  |      /         06 Januari           \\      |',
  '  |    /         Denny  &  Rima           \\    |',
  '  +--------------------------------------------+',
];
