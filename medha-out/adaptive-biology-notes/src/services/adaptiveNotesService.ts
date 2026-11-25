import {
  PROTOTYPE_FALLBACK_EXAM_PROFILE,
  PROTOTYPE_FALLBACK_NOTES,
} from '../data/prototypeFallback';
import { generateStudentAdaptiveNotes } from '../engine/dnaAnalyzer';
import type {
  AdaptiveNote,
  NoteStatus,
  StudentExamProfile,
} from '../types/adaptiveNotes';
import type { AdaptiveNotesRepository } from './supabaseContracts';

const STORAGE_PREFIX = 'admitiq_note_statuses_v2';

function loadUserNoteStatuses(userId: string): Record<string, NoteStatus> {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}:${userId}`);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, NoteStatus>;
  } catch {
    return {};
  }
}

function saveUserNoteStatus(
  userId: string,
  noteId: string,
  status: NoteStatus
): void {
  try {
    const current = loadUserNoteStatuses(userId);
    current[noteId] = status;
    window.localStorage.setItem(
      `${STORAGE_PREFIX}:${userId}`,
      JSON.stringify(current)
    );
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Adaptive Notes Repository structured for Supabase database integration.
 * Replace prototype fallback reads with `supabase.from(...)` queries once connected.
 */
export const adaptiveNotesService: AdaptiveNotesRepository = {
  async getExamProfile(userId: string): Promise<StudentExamProfile | null> {
    if (!userId) return null;
    // Temporary prototype fallback until Supabase DB is wired
    return {
      ...PROTOTYPE_FALLBACK_EXAM_PROFILE,
      userId,
    };
  },

  async getAdaptiveNotes(userId: string): Promise<AdaptiveNote[]> {
    if (!userId) return [];
    const examProfile = await this.getExamProfile(userId);
    if (!examProfile) return [];

    const savedStatuses = loadUserNoteStatuses(userId);
    const scopedTemplates = PROTOTYPE_FALLBACK_NOTES.map((note) => ({
      ...note,
      studentId: userId,
    }));

    return generateStudentAdaptiveNotes(
      userId,
      examProfile.signals,
      scopedTemplates,
      savedStatuses
    );
  },

  async updateNoteStatus(
    userId: string,
    noteId: string,
    status: NoteStatus
  ): Promise<void> {
    if (!userId) return;
    saveUserNoteStatus(userId, noteId, status);
  },
};
