window.addEventListener('DOMContentLoaded', () => {
  const themeSelect = document.getElementById('theme');
  const usernameInput = document.getElementById('username');
  const saveBtn = document.getElementById('saveSettings');

  // Load existing settings
  try {
    const savedTheme = localStorage.getItem('tg_theme') || 'dark';
    const savedUsername = localStorage.getItem('tg_username') || '';
    themeSelect.value = savedTheme;
    usernameInput.value = savedUsername;
    document.body.dataset.theme = savedTheme; // live preview
  } catch (_) {}

  // Update live preview when theme changes
  themeSelect.addEventListener('change', () => {
    document.body.dataset.theme = themeSelect.value;
  });

  // Save settings
  saveBtn.addEventListener('click', () => {
    try {
      localStorage.setItem('tg_theme', themeSelect.value);
      localStorage.setItem('tg_username', usernameInput.value.trim());
      alert('Settings saved');
    } catch (e) {
      alert('Could not save settings');
    }
  });
});

