import React from 'react';
import { X } from 'lucide-react';

const APPAREL_CHART = [
  ['XS', '34', '28', '25.5'],
  ['S', '36', '30', '26.5'],
  ['M', '38', '32', '27.5'],
  ['L', '40', '34', '28.5'],
  ['XL', '42', '36', '29.5'],
  ['XXL', '44', '38', '30.5'],
];

export default function SizeChartModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close" onClick={onClose}>
          <X size={20} />
        </button>
        <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800 }}>Size Chart</h2>
        <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--ink-muted)' }}>
          All body measurements are in inches. If you are between sizes, size up for a relaxed fit.
        </p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ background: 'var(--surface)', textAlign: 'left' }}>
              <th style={{ padding: '10px 12px' }}>Size</th>
              <th style={{ padding: '10px 12px' }}>Chest / Bust</th>
              <th style={{ padding: '10px 12px' }}>Waist</th>
              <th style={{ padding: '10px 12px' }}>Garment Length</th>
            </tr>
          </thead>
          <tbody>
            {APPAREL_CHART.map((row) => (
              <tr key={row[0]} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{row[0]}</td>
                <td style={{ padding: '10px 12px' }}>{row[1]}&quot;</td>
                <td style={{ padding: '10px 12px' }}>{row[2]}&quot;</td>
                <td style={{ padding: '10px 12px' }}>{row[3]}&quot;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
