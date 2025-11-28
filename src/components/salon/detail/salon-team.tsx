import { Staff } from '@/types/database'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Star } from 'lucide-react'

interface SalonTeamProps {
  staff: Staff[]
}

export function SalonTeam({ staff }: SalonTeamProps) {
  if (staff.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No team members listed yet.
      </p>
    )
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {staff.map((member) => (
        <Card key={member.id}>
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={member.avatar || undefined} alt={member.name} />
                <AvatarFallback className="text-lg bg-primary/10 text-primary">
                  {getInitials(member.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold">{member.name}</h4>
                {member.title && (
                  <p className="text-sm text-muted-foreground">{member.title}</p>
                )}
                <div className="flex items-center gap-1 mt-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{member.rating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">
                    ({member.review_count} reviews)
                  </span>
                </div>
                {member.bio && (
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                    {member.bio}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
