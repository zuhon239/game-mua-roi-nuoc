// Initialize Supabase client
const supabaseUrl = 'YOUR_SUPABASE_URL'; // Replace with your Supabase URL
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'; // Replace with your Supabase anon key
const supabase = Supabase.createClient(supabaseUrl, supabaseKey);

// Fetch story data
async function getStoryData() {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .order('chapter_id', { ascending: true });
  if (error) {
    console.error('Error fetching story:', error);
    return [];
  }
  return data;
}

// Save player score
async function saveScore(playerName, score) {
  const { error } = await supabase
    .from('scores')
    .insert([{ player_name: playerName, score: score }]);
  if (error) {
    console.error('Error saving score:', error);
  }
}

export { getStoryData, saveScore };