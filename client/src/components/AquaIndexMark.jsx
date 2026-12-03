import React from 'react';

const AquaIndexMark = ({ size = 22, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
    {...props}
  >
    <path
      d="M16 3.5C12.2 8.6 7.5 13.3 7.5 19.2a8.5 8.5 0 0 0 17 0C24.5 13.3 19.8 8.6 16 3.5Z"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path
      d="M11 17c1.65-1.25 3.3-1.25 5 0s3.35 1.25 5 0M11 21c1.65-1.25 3.3-1.25 5 0s3.35 1.25 5 0"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="20.7" cy="10.8" r="1.15" fill="currentColor" />
  </svg>
);

export default AquaIndexMark;
