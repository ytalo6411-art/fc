export type Role = 'jogador' | 'academia' | 'treinador' | 'preparador' | 'analista' | 'olheiro' | 'clube' | 'responsavel' | 'admin';

export interface Profile {
  id: string; email: string; full_name: string | null; role: Role;
  avatar_url: string | null; city: string | null; state: string | null;
  onboarding_done: boolean; is_admin: boolean;
  created_at: string; updated_at: string;
}

export interface PlayerProfile {
  user_id: string; nickname: string | null; birth_date: string | null;
  primary_position: string | null; secondary_positions: string[];
  dominant_foot: string | null; height_cm: number | null; weight_kg: number | null;
  category: string | null; city: string | null; academy_id: string | null;
  shirt_number: number | null; discovery_enabled: boolean; bio: string | null;
}

export interface ProfessionalProfile {
  user_id: string; specialty: string | null; categories: string[];
  certifications: string | null; experience_years: number | null;
  academy_id: string | null; region: string | null;
  positions_of_interest: string[]; analysis_types: string[]; methods: string | null; bio: string | null;
}

export interface Academy {
  id: string; owner_user_id: string; name: string; crest_url: string | null;
  description: string | null; city: string | null; state: string | null; address: string | null;
  categories: string[]; modalities: string[]; responsible_name: string | null;
  contact_email: string | null; contact_phone: string | null;
  created_at: string; updated_at: string;
}

export interface AcademyMember {
  id: string; academy_id: string; user_id: string; member_role: string;
  permissions: Record<string, unknown>; status: string; invited_by: string | null; created_at: string;
}

export interface Team { id: string; academy_id: string | null; owner_user_id: string; name: string; category: string | null; coach_user_id: string | null; created_at: string; updated_at: string; }
export interface CategoryRow { id: string; academy_id: string | null; name: string; age_range: string | null; created_at: string; }
export interface GuardianLink { id: string; guardian_user_id: string; athlete_user_id: string; relationship: string | null; status: string; created_at: string; }
export interface Invitation { id: string; academy_id: string; email: string; role: string; token: string; status: string; expires_at: string; created_by: string | null; created_at: string; }
export interface Enrollment { id: string; academy_id: string; athlete_user_id: string; team_id: string | null; status: string; created_at: string; }

export interface TrainingSession {
  id: string; academy_id: string | null; team_id: string | null; coach_user_id: string | null;
  title: string; objective: string | null; category: string | null; duration_min: number | null;
  intensity: string | null; exercises: unknown[]; materials: string | null; notes: string | null;
  scheduled_at: string | null; created_at: string; updated_at: string;
}

export interface Exercise {
  id: string; owner_user_id: string | null; academy_id: string | null; name: string;
  category: string; objective: string | null; players_count: number | null; duration_min: number | null;
  intensity: string | null; materials: string | null; instructions: string | null;
  is_favorite: boolean; created_at: string;
}

export interface BoardElement { id: string; type: string; x: number; y: number; label?: string; color?: string; x2?: number; y2?: number; style?: string; }
export interface TacticalBoard { id: string; owner_user_id: string; name: string; formation: string | null; elements: BoardElement[]; created_at: string; updated_at: string; }

export interface Match {
  id: string; academy_id: string | null; team_id: string | null; created_by: string | null;
  opponent: string; category: string | null; competition: string | null; match_date: string | null;
  match_time: string | null; venue: string | null; formation: string | null;
  lineup: unknown[]; bench: unknown[]; home_score: number | null; away_score: number | null;
  notes: string | null; created_at: string; updated_at: string;
}

export interface MatchPlayer {
  id: string; match_id: string; user_id: string | null; player_name: string | null;
  position: string | null; goals: number; assists: number; yellow_cards: number; red_cards: number;
  minutes_played: number | null; created_at: string;
}

export interface Evaluation {
  id: string; athlete_user_id: string; evaluator_user_id: string; level: number;
  method: string | null; notes: string | null; evaluation_date: string; created_at: string;
}

export interface EvaluationTest { id: string; evaluation_id: string; test_name: string; methodology: string | null; result: number | null; unit: string | null; observations: string | null; created_at: string; }
export interface PlayerAttribute { id: string; athlete_user_id: string; attribute_code: string; group_name: string; value: number; source: string; evaluation_id: string | null; created_at: string; }
export interface OverallHistory { id: string; athlete_user_id: string; overall: number; version: string; weights: Record<string, number>; explanation: string | null; created_at: string; }
export interface Badge { id: string; code: string; name: string; description: string | null; criterion: string | null; category: string; tier: string; asset_path: string | null; created_at: string; }
export interface PlayerBadge { id: string; athlete_user_id: string; badge_id: string; awarded_by: string | null; validation_status: string; awarded_at: string; }
export interface Uniform { id: string; owner_user_id: string; academy_id: string | null; name: string; kit_type: string; model: string; colors: Record<string, string>; shirt_number: number | null; player_name: string | null; sponsor: string | null; collar: string | null; sleeves: string | null; created_at: string; updated_at: string; }

export interface Appointment {
  id: string; owner_user_id: string; academy_id: string | null; team_id: string | null;
  title: string; type: string; event_date: string; start_time: string; end_time: string | null;
  venue: string | null; responsible: string | null; participants: string[]; notes: string | null;
  status: string; created_at: string; updated_at: string;
}

export interface Attendance { id: string; session_id: string; athlete_user_id: string; present: boolean; notes: string | null; created_at: string; }
export interface ReportRow { id: string; owner_user_id: string; title: string; type: string; filters: Record<string, unknown>; data: Record<string, unknown>; created_at: string; }
export interface NotificationRow { id: string; user_id: string; type: string; title: string; body: string | null; is_read: boolean; created_at: string; }
export interface DocumentRow { id: string; owner_user_id: string; academy_id: string | null; name: string; url: string | null; type: string | null; created_at: string; }
export interface ScoutingList { id: string; owner_user_id: string; name: string; created_at: string; }
export interface ScoutingObservation { id: string; list_id: string; athlete_user_id: string; notes: string | null; interest_level: string | null; created_at: string; }
export interface ConsentRecord { id: string; athlete_user_id: string; guardian_user_id: string | null; scope: string; status: string; created_at: string; }
export interface AuditLog { id: string; actor_user_id: string | null; action: string; entity_type: string; entity_id: string | null; metadata: Record<string, unknown>; created_at: string; }

export type TableName =
  | 'profiles' | 'user_roles' | 'player_profiles' | 'professional_profiles' | 'academies'
  | 'academy_members' | 'teams' | 'categories' | 'guardian_links' | 'invitations' | 'enrollments'
  | 'training_sessions' | 'exercises' | 'tactical_boards' | 'matches' | 'match_players'
  | 'evaluations' | 'evaluation_tests' | 'player_attributes' | 'overall_history' | 'badges'
  | 'player_badges' | 'uniforms' | 'appointments' | 'attendance' | 'reports' | 'notifications'
  | 'documents' | 'scouting_lists' | 'scouting_observations' | 'consent_records' | 'audit_logs' | 'app_settings';
