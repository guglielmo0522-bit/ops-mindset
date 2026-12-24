import { emptyPhases, phasesToRun, routineIsEmpty, toggleTool, toolsIn } from '@/utils/routine';

describe('toggleTool', () => {
  it('adds and removes tools, keeping the book’s order', () => {
    let phases = emptyPhases();
    phases = toggleTool(phases, 'thirty_min', 'breathing');
    phases = toggleTool(phases, 'thirty_min', 'confidence_statements');
    expect(toolsIn({ phases }, 'thirty_min')).toEqual(['confidence_statements', 'breathing']);
    phases = toggleTool(phases, 'thirty_min', 'breathing');
    expect(toolsIn({ phases }, 'thirty_min')).toEqual(['confidence_statements']);
    expect(toolsIn({ phases }, 'day_before')).toEqual([]);
  });
});

describe('phasesToRun', () => {
  it('runs only phases with tools or a note, in order', () => {
    const phases = toggleTool(toggleTool(emptyPhases(), 'immediately', 'breathing'), 'day_before', 'bank_review');
    expect(phasesToRun({ phases, phaseNotes: { on_the_way: 'Playlist' } })).toEqual(['day_before', 'on_the_way', 'immediately']);
    expect(routineIsEmpty({ phases: emptyPhases() })).toBe(true);
  });
});
