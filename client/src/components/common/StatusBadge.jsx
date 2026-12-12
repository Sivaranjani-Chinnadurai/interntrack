import React from 'react';
import { STATUS_STYLES } from '../../utils/constants';

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.Wishlist}`}>
    {status}
  </span>
);

export default StatusBadge;
