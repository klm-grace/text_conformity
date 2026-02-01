import { memo } from "react";

// Extremely pure component: renders once, forever.
function HistoryTableHeaderComponent() {
  return (
    <thead>
      <tr>
        <th>Date</th>
        <th>Texte</th>
        <th>Score</th>
        <th>Évaluation</th>
        <th>Actions</th>
      </tr>
    </thead>
  );
}

export const HistoryTableHeader = memo(HistoryTableHeaderComponent);
