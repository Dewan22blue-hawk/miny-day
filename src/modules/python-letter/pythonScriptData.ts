export interface PythonCodeLine {
  lineNo: number;
  stage: 1 | 2 | 3;
  code: string;
}

export const PYTHON_LOVE_LETTER_TEXT =
  'Kalau aku bisa kasih kamu satu hal di ulang tahun ke-22 ini, aku pengen kamu lihat diri kamu lewat mata aku. Kamu hebat banget sudah resmi jadi Rima Maharani, S.Kep. dan sekarang terus berjuang di Profesi Ners menuju Ns. Rima Maharani, S.Kep. Mulai 06 Januari ini, hari lahir kamu juga resmi jadi anniversary kita berdua. Happy 22nd Birthday, Happy Graduation, & Happy Anniversary, Rima.';

export const PYTHON_CODE_LINES: PythonCodeLine[] = [
  { lineNo: 1, stage: 1, code: '# coded a love letter in Python for Rima Maharani, S.Kep.' },
  { lineNo: 2, stage: 1, code: 'from heart import Seal, PaperNote, AsciiRose' },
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
  { lineNo: 19, stage: 3, code: '    # Stage 3: Morph letters into blooming ASCII rose' },
  { lineNo: 20, stage: 3, code: '    particles = note.dissolve_to_glyphs("iloveyourima")' },
  { lineNo: 21, stage: 3, code: '    rose = AsciiRose.bloom_from(particles, color="crimson")' },
  { lineNo: 22, stage: 3, code: '    rose.grow_stem_and_leaves(color="emerald")' },
  { lineNo: 23, stage: 3, code: '    return rose.keep_forever(for_whom=recipient)' },
  { lineNo: 24, stage: 3, code: '' },
  { lineNo: 25, stage: 3, code: 'love_letter_for_rima()' },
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
