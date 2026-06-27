import type { TeamMember } from "../lib/data-store";

export function Avatar({ member, size = 32, className = "" }: { member: TeamMember; size?: number; className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-semibold text-white ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38, backgroundColor: member.avatarColor }}
      title={member.name}
      aria-label={member.name}
    >
      {member.initials}
    </span>
  );
}

export function AvatarStack({ members, max = 4, size = 26 }: { members: TeamMember[]; max?: number; size?: number }) {
  const visible = members.slice(0, max);
  const overflow = members.length - visible.length;
  return (
    <div className="flex -space-x-2">
      {visible.map((m) => (
        <span key={m.id} className="rounded-full ring-2 ring-background"><Avatar member={m} size={size} /></span>
      ))}
      {overflow > 0 && (
        <span className="grid place-items-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground ring-2 ring-background" style={{ width: size, height: size }}>
          +{overflow}
        </span>
      )}
    </div>
  );
}
