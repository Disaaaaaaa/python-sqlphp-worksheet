const SUPABASE_URL = 'https://gnfasafbwcdagbjysrvh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kFM8Vq23XpvLk6yUsg4s-Q_WlVG53T2';

// Initialize the Supabase client as 'sb' to avoid conflicts with the library global 'supabase'
if (!window.sb) {
    const lib = window.supabase;
    if (lib && lib.createClient) {
        window.sb = lib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
}


// Progress Tracking Helper
async function saveProgress(module_id, task_id, status, solution = '') {
    if (!window.user || !window.sb) return;
    try {
        const { error } = await window.sb
            .from('task_progress')
            .upsert({
                user_id: window.user.id,
                practice_type: module_id,
                task_id: task_id,
                status: status,
                solution: solution,
                updated_at: new Date()
            }, { onConflict: 'user_id,practice_type,task_id' });
        if (error) console.error("Error saving progress:", error);
    } catch (e) {
        console.error("Failed to save progress:", e);
    }
}

