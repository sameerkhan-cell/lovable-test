export interface AssignedPerson {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl?: string | null;
  role: 'Creator' | 'Assigned' | 'Collaborator';
}

type UserSummary = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl?: string | null;
};

export function buildAssignedPeople(
  assignee?: UserSummary | null,
  participants?: Array<{
    userId: string;
    role: string;
    user: UserSummary;
  }>,
  createdBy?: UserSummary | null,
): AssignedPerson[] {
  const people: AssignedPerson[] = [];

  if (createdBy) {
    people.push({
      ...createdBy,
      role: 'Creator',
    });
  }

  if (assignee && !people.some((person) => person.id === assignee.id)) {
    people.push({
      ...assignee,
      role: 'Assigned',
    });
  }

  const collaborators = participants?.filter((p) => p.role === 'COLLABORATOR') ?? [];
  for (const participant of collaborators) {
    if (!people.some((person) => person.id === participant.user.id)) {
      people.push({
        ...participant.user,
        role: 'Collaborator',
      });
    }
  }

  return people;
}
