export type AuthorCard = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  department: string | null;
  verified: boolean;
};

export type PollOption = {
  id: string;
  label: string;
  votes: number;
  selected: boolean;
};

export type Post = {
  id: string;
  body: string;
  post_type: string;
  audience: string;
  media_urls: string[];
  link_url: string | null;
  community_id: string | null;
  community_name: string | null;
  created_at: string;
  author: AuthorCard;
  like_count: number;
  comment_count: number;
  liked: boolean;
  saved: boolean;
  mine: boolean;
  poll: {
    id: string;
    question: string;
    allow_multiple: boolean;
    expires_at: string | null;
    options: PollOption[];
  } | null;
};

export type CommentItem = {
  id: string;
  body: string;
  parent_id: string | null;
  created_at: string;
  author: AuthorCard;
  like_count: number;
  liked: boolean;
  mine: boolean;
};

export type Community = {
  id: string;
  name: string;
  description: string;
  category: string;
  visibility: string;
  requires_approval: boolean;
  rules: string | null;
  member_count: number;
  joined: boolean;
  role: string | null;
  created_at: string;
};

export type EventItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  starts_at: string;
  organizer: string;
  participant_count: number;
  rsvp_status: string | null;
  featured: boolean;
  cancelled: boolean;
  instructions: string | null;
  registration_url: string | null;
  location_url: string | null;
  mine: boolean;
};

export type Conversation = {
  id: string;
  kind: string;
  title: string;
  last_message: string | null;
  last_at: string;
  unread_count: number;
};

export type ChatMessage = {
  id: string;
  body: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
  mine: boolean;
};

export type Profile = {
  id: string;
  full_name: string;
  role: string;
  email: string | null;
  bio: string | null;
  skills: string | null;
  interests: string | null;
  department: string | null;
  degree_program: string | null;
  semester: string | null;
  admission_batch: string | null;
  roll_number: string | null;
  verification_status: string;
  following: boolean;
  follower_count: number;
  is_self: boolean;
};

export type Page<T> = { items: T[]; next_cursor: string | null };
