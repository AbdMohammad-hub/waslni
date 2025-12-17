import { useQuery } from '@tanstack/react-query'
import { companyAdminApi } from '../services/api'
import { Route, MapPin, Flag, Users, Clock, Loader2 } from 'lucide-react'

export default function Trips() {
  const { data: trips, isLoading } = useQuery({
    queryKey: ['trips'],
    queryFn: () => companyAdminApi.getTrips(),
  })

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      SCHEDULED: 'bg-blue-500/20 text-blue-400',
      ACTIVE: 'bg-yellow-500/20 text-yellow-400',
      COMPLETED: 'bg-green-500/20 text-green-400',
      CANCELLED: 'bg-red-500/20 text-red-400',
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.SCHEDULED}`}>
        {status}
      </span>
    )
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Trips</h1>
        <p className="text-slate-400 mt-1">Monitor all trips</p>
      </div>

      {/* Trips List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
            <Loader2 size={32} className="animate-spin text-primary-500 mx-auto" />
          </div>
        ) : trips?.data?.length === 0 ? (
          <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
            <Route size={48} className="text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No trips found</p>
          </div>
        ) : (
          trips?.data?.map((trip: any) => (
            <div key={trip.id} className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
                    <Route size={24} className="text-primary-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-white">{trip.driver?.name || 'Driver'}</p>
                      {getStatusBadge(trip.status)}
                    </div>
                    <p className="text-sm text-slate-400">{trip.driver?.carModel} • {trip.driver?.plateNumber}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-400">{trip.fare} ILS</p>
                  <p className="text-sm text-slate-400">per seat</p>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-green-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Pickup</p>
                    <p className="text-white">{trip.pickup?.address || 'N/A'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Flag size={18} className="text-red-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Destination</p>
                    <p className="text-white">{trip.destination?.address || 'N/A'}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-4 border-t border-slate-700">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock size={16} />
                  <span className="text-sm">{formatDate(trip.pickupTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Users size={16} />
                  <span className="text-sm">
                    {trip.totalSeats - trip.availableSeats}/{trip.totalSeats} booked
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

