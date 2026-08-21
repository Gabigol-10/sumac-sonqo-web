import { Shield, User } from 'lucide-react';

export default function RoleBadge({ role }) {
  if (role === 'ADMIN') {
    return (
      <span className="badge badge-admin">
        <Shield size={10} />
        Admin
      </span>
    );
  }
  return (
    <span className="badge badge-participant">
      <User size={10} />
      Participante
    </span>
  );
}
