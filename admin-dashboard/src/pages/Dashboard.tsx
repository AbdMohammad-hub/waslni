import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { Users, Car, Route, CreditCard, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuthStore()
  const isSystemAdmin = user?.role === 'SYSTEM_ADMIN'

  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: () => adminApi.getStats(),
    enabled: isSystemAdmin,
  })

  const statCards = isSystemAdmin ? [
    { name: 'Total Users', value: stats?.data?.totalUsers || 0, icon: Users, color: 'bg-blue-500' },
    { name: 'Passengers', value: stats?.data?.totalPassengers || 0, icon: Users, color: 'bg-green-500' },
    { name: 'Total Drivers', value: stats?.data?.totalDrivers || 0, icon: Car, color: 'bg-purple-500' },
    { name: 'Approved Drivers', value: stats?.data?.approvedDrivers || 0, icon: CheckCircle, color: 'bg-emerald-500' },
    { name: 'Pending Drivers', value: stats?.data?.pendingDrivers || 0, icon: Clock, color: 'bg-yellow-500' },
    { name: 'Total Trips', value: stats?.data?.totalTrips || 0, icon: Route, color: 'bg-cyan-500' },
    { name: 'Total Bookings', value: stats?.data?.totalBookings || 0, icon: TrendingUp, color: 'bg-pink-500' },
    { name: 'Total Payments', value: stats?.data?.totalPayments || 0, icon: CreditCard, color: 'bg-orange-500' },
  ] : []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-1">Welcome back, {user?.name}</p>
      </div>

      {/* Stats Grid */}
      {isSystemAdmin && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <div key={stat.name} className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{stat.name}</p>
                  <p className="text-2xl font-bold text-white mt-1">
                    {isLoading ? '...' : stat.value}
                  </p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <stat.icon size={24} className="text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isSystemAdmin && (
            <a href="/companies" className="flex items-center gap-3 p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                <Users size={20} className="text-primary-400" />
              </div>
              <div>
                <p className="font-medium text-white">Manage Companies</p>
                <p className="text-sm text-slate-400">View & add companies</p>
              </div>
            </a>
          )}
          <a href="/drivers" className="flex items-center gap-3 p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <Car size={20} className="text-green-400" />
            </div>
            <div>
              <p className="font-medium text-white">Review Drivers</p>
              <p className="text-sm text-slate-400">Approve pending drivers</p>
            </div>
          </a>
          <a href="/trips" className="flex items-center gap-3 p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Route size={20} className="text-purple-400" />
            </div>
            <div>
              <p className="font-medium text-white">View Trips</p>
              <p className="text-sm text-slate-400">Monitor all trips</p>
            </div>
          </a>
          {isSystemAdmin && (
            <a href="/users" className="flex items-center gap-3 p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Users size={20} className="text-orange-400" />
              </div>
              <div>
                <p className="font-medium text-white">Manage Users</p>
                <p className="text-sm text-slate-400">View all users</p>
              </div>
            </a>
          )}
        </div>
      </div>

      {/* Company Admin Info */}
      {!isSystemAdmin && (
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h2 className="text-lg font-semibold text-white mb-4">Company Admin Portal</h2>
          <p className="text-slate-400">
            As a Company Admin, you can manage your company's drivers, view trips, and monitor ratings.
            Use the navigation menu to access different sections.
          </p>
        </div>
      )}
    </div>
  )
}

