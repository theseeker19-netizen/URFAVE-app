export type SavedLinkRow = {
  id: string;
  user_id: string;
  url: string;
  title: string | null;
  category: string;
  tags: string[];
  is_favorite: boolean;
  platform_name: string | null;
  platform_color: string | null;
  created_at: string;
  updated_at: string;
};
