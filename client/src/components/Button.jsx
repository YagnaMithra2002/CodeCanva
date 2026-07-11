import { Link } from 'react-router-dom';

export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  to,
  ...props
}) {
  const base = variant === 'primary' ? 'btn-primary' : 'btn-secondary';
  const classes = `${base} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
