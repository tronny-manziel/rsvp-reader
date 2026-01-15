/**
 * Settings Component - Customization options
 */

import { Settings as SettingsIcon, RotateCcw } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { resetSettings } from '../utils/storage';
import './Settings.css';

export function Settings({ isOpen, onClose }) {
  const { state, updateSettings } = useApp();
  const { settings } = state;

  const handleReset = async () => {
    if (confirm('Reset all settings to defaults?')) {
      const defaults = await resetSettings();
      updateSettings(defaults);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <SettingsIcon size={24} />
          <h2>Settings</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="settings-content">
          <section className="settings-section">
            <h3>Speed Settings</h3>

            <div className="setting-row">
              <label>Default Speed (WPM)</label>
              <input
                type="number"
                value={settings.defaultWpm}
                onChange={(e) => updateSettings({ defaultWpm: Number(e.target.value) })}
                min={100}
                max={1000}
                step={10}
              />
            </div>

            <div className="setting-row">
              <label>Minimum Speed</label>
              <input
                type="number"
                value={settings.minWpm}
                onChange={(e) => updateSettings({ minWpm: Number(e.target.value) })}
                min={50}
                max={500}
                step={10}
              />
            </div>

            <div className="setting-row">
              <label>Maximum Speed</label>
              <input
                type="number"
                value={settings.maxWpm}
                onChange={(e) => updateSettings({ maxWpm: Number(e.target.value) })}
                min={500}
                max={2000}
                step={10}
              />
            </div>

            <div className="setting-row">
              <label>Auto Ramp Step</label>
              <input
                type="number"
                value={settings.autoRampStep}
                onChange={(e) => updateSettings({ autoRampStep: Number(e.target.value) })}
                min={5}
                max={50}
                step={5}
              />
              <span className="setting-hint">WPM increase per interval</span>
            </div>

            <div className="setting-row">
              <label>Auto Ramp Interval</label>
              <input
                type="number"
                value={settings.autoRampInterval}
                onChange={(e) => updateSettings({ autoRampInterval: Number(e.target.value) })}
                min={5}
                max={100}
                step={5}
              />
              <span className="setting-hint">Words before speed increase</span>
            </div>
          </section>

          <section className="settings-section">
            <h3>Appearance</h3>

            <div className="setting-row">
              <label>Background Color</label>
              <div className="color-input">
                <input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) => updateSettings({ backgroundColor: e.target.value })}
                />
                <span>{settings.backgroundColor}</span>
              </div>
            </div>

            <div className="setting-row">
              <label>Text Color</label>
              <div className="color-input">
                <input
                  type="color"
                  value={settings.textColor}
                  onChange={(e) => updateSettings({ textColor: e.target.value })}
                />
                <span>{settings.textColor}</span>
              </div>
            </div>

            <div className="setting-row">
              <label>ORP Highlight Color</label>
              <div className="color-input">
                <input
                  type="color"
                  value={settings.orpColor}
                  onChange={(e) => updateSettings({ orpColor: e.target.value })}
                />
                <span>{settings.orpColor}</span>
              </div>
            </div>

            <div className="setting-row">
              <label>Font Size</label>
              <input
                type="number"
                value={settings.fontSize}
                onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
                min={24}
                max={96}
                step={4}
              />
              <span className="setting-hint">pixels</span>
            </div>

            <div className="setting-row">
              <label>Font Family</label>
              <select
                value={settings.fontFamily}
                onChange={(e) => updateSettings({ fontFamily: e.target.value })}
              >
                <option value="system-ui, -apple-system, sans-serif">System Default</option>
                <option value="'SF Pro Display', sans-serif">SF Pro</option>
                <option value="'Inter', sans-serif">Inter</option>
                <option value="'Roboto', sans-serif">Roboto</option>
                <option value="'Georgia', serif">Georgia</option>
                <option value="'Courier New', monospace">Courier</option>
              </select>
            </div>
          </section>

          <div className="settings-preview">
            <h3>Preview</h3>
            <div
              className="preview-box"
              style={{
                backgroundColor: settings.backgroundColor,
                fontFamily: settings.fontFamily
              }}
            >
              <span style={{ color: settings.textColor, fontSize: settings.fontSize / 2 }}>
                Pre
              </span>
              <span style={{ color: settings.orpColor, fontSize: settings.fontSize / 2, fontWeight: 700 }}>
                v
              </span>
              <span style={{ color: settings.textColor, fontSize: settings.fontSize / 2 }}>
                iew
              </span>
            </div>
          </div>
        </div>

        <div className="settings-footer">
          <button className="reset-btn" onClick={handleReset}>
            <RotateCcw size={16} />
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
}
