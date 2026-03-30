import { Storage } from '../shared/storage.js';
import { hashPassword, verifyPassword } from '../shared/crypto.js';
import { DEFAULT_GROUPS } from '../shared/constants.js';

const elements = {
  exportBtn: document.getElementById('export-btn') as HTMLButtonElement,
  importBtn: document.getElementById('import-btn') as HTMLButtonElement,
  searchInput: document.getElementById('search-input') as HTMLInputElement,
  addSiteBtn: document.getElementById('add-site-btn') as HTMLButtonElement,
  sitesList: document.getElementById('sites-list') as HTMLDivElement,
  changePasswordBtn: document.getElementById('change-password-btn') as HTMLButtonElement,
  statSites: document.getElementById('stat-sites') as HTMLSpanElement,
  addSiteModal: document.getElementById('add-site-modal') as HTMLDivElement,
  newSitePattern: document.getElementById('new-site-pattern') as HTMLInputElement,
  newSiteGroup: document.getElementById('new-site-group') as HTMLSelectElement,
  cancelAddBtn: document.getElementById('cancel-add-btn') as HTMLButtonElement,
  confirmAddBtn: document.getElementById('confirm-add-btn') as HTMLButtonElement,
  passwordModal: document.getElementById('password-modal') as HTMLDivElement,
  currentPassword: document.getElementById('current-password') as HTMLInputElement,
  newPassword: document.getElementById('new-password') as HTMLInputElement,
  confirmPassword: document.getElementById('confirm-password') as HTMLInputElement,
  cancelPasswordBtn: document.getElementById('cancel-password-btn') as HTMLButtonElement,
  confirmPasswordBtn: document.getElementById('confirm-password-btn') as HTMLButtonElement,
};

let config = await Storage.getConfig();

function renderSites(filter: string = ''): void {
  const filteredSites = config.blockedSites.filter((site) =>
    site.pattern.toLowerCase().includes(filter.toLowerCase()) ||
    site.group.toLowerCase().includes(filter.toLowerCase())
  );

  elements.statSites.textContent = config.blockedSites.length.toString();

  if (filteredSites.length === 0) {
    elements.sitesList.innerHTML = `
      <div class="empty-state">
        ${filter ? 'No sites found' : 'No blocked sites yet'}
      </div>
    `;
    return;
  }

  elements.sitesList.innerHTML = filteredSites.map((site) => `
    <div class="site-item" data-id="${site.id}">
      <div class="site-info">
        <div class="site-pattern">${escapeHtml(site.pattern)}</div>
        <div class="site-group">${escapeHtml(site.group)}</div>
      </div>
      <button class="btn btn-danger delete-btn" data-id="${site.id}">Delete</button>
    </div>
  `).join('');

  // Add delete listeners
  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn as HTMLButtonElement).dataset.id;
      if (id) handleDeleteSite(id);
    });
  });
}

async function handleDeleteSite(id: string): Promise<void> {
  try {
    config = await Storage.removeBlockedSite(id);
    chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });
    renderSites(elements.searchInput.value);
  } catch (error) {
    console.error('Failed to delete site:', error);
  }
}

function openModal(modal: HTMLDivElement): void {
  modal.classList.add('active');
}

function closeModal(modal: HTMLDivElement): void {
  modal.classList.remove('active');
}

async function handleAddSite(): Promise<void> {
  const pattern = elements.newSitePattern.value.trim();
  const group = elements.newSiteGroup.value;

  if (!pattern) {
    alert('Please enter a website pattern');
    return;
  }

  try {
    config = await Storage.addBlockedSite(pattern, group);
    chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });
    renderSites(elements.searchInput.value);
    closeModal(elements.addSiteModal);
    elements.newSitePattern.value = '';
  } catch (error) {
    console.error('Failed to add site:', error);
    alert('Failed to add site. Please try again.');
  }
}

async function handleChangePassword(): Promise<void> {
  const current = elements.currentPassword.value;
  const newPass = elements.newPassword.value;
  const confirm = elements.confirmPassword.value;

  if (newPass !== confirm) {
    alert('New passwords do not match');
    return;
  }

  if (newPass.length < 4) {
    alert('Password must be at least 4 characters');
    return;
  }

  try {
    if (config.passwordHash) {
      const valid = await verifyPassword(current, config.passwordHash);
      if (!valid) {
        alert('Current password is incorrect');
        return;
      }
    }

    const newHash = await hashPassword(newPass);
    config = await Storage.updateConfig({ passwordHash: newHash });
    closeModal(elements.passwordModal);
    elements.currentPassword.value = '';
    elements.newPassword.value = '';
    elements.confirmPassword.value = '';
    alert('Password updated successfully');
  } catch (error) {
    console.error('Failed to change password:', error);
    alert('Failed to change password. Please try again.');
  }
}

async function handleExport(): Promise<void> {
  try {
    const json = await Storage.exportConfig();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blocksite-config.json';
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to export config:', error);
    alert('Failed to export config');
  }
}

async function handleImport(): Promise<void> {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';

  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      config = await Storage.importConfig(text);
      chrome.runtime.sendMessage({ type: 'UPDATE_RULES' });
      renderSites(elements.searchInput.value);
      alert('Config imported successfully');
    } catch (error) {
      console.error('Failed to import config:', error);
      alert('Failed to import config. Please check the file format.');
    }
  };

  input.click();
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function init(): void {
  // Populate group options
  [...DEFAULT_GROUPS, 'Custom'].forEach((group) => {
    const option = document.createElement('option');
    option.value = group;
    option.textContent = group;
    elements.newSiteGroup.appendChild(option);
  });

  // Initial render
  renderSites();

  // Event listeners
  elements.searchInput.addEventListener('input', (e) => {
    renderSites((e.target as HTMLInputElement).value);
  });

  elements.addSiteBtn.addEventListener('click', () => {
    openModal(elements.addSiteModal);
  });

  elements.cancelAddBtn.addEventListener('click', () => {
    closeModal(elements.addSiteModal);
  });

  elements.confirmAddBtn.addEventListener('click', handleAddSite);

  elements.changePasswordBtn.addEventListener('click', () => {
    openModal(elements.passwordModal);
  });

  elements.cancelPasswordBtn.addEventListener('click', () => {
    closeModal(elements.passwordModal);
  });

  elements.confirmPasswordBtn.addEventListener('click', handleChangePassword);

  elements.exportBtn.addEventListener('click', handleExport);
  elements.importBtn.addEventListener('click', handleImport);

  // Close modals on outside click
  [elements.addSiteModal, elements.passwordModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal);
      }
    });
  });
}

init();
