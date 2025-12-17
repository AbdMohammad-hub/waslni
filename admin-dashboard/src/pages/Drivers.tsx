import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi, companyAdminApi } from '../services/api'
import { useAuthStore } from '../store/authStore'
import { Car, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react'

export default function Drivers() {
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const isSystemAdmin = user?.role === 'SYSTEM_ADMIN'

  const { data: drivers, isLoading } = useQuery({
    queryKey: ['drivers'],
    queryFn: () => isSystemAdmin ? adminApi.getDrivers() : companyAdminApi.getDrivers(),
  })

  const approveMutation = useMutation({
    mutationFn: (id: string) => isSystemAdmin ? adminApi.approveDriver(id) : companyAdminApi.approveDriver(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drivers'] }),
  })

  const rejectMutation = useMutation({
    mutationFn: (id: string) => isSystemAdmin ? adminApi.rejectDriver(id) : companyAdminApi.rejectDriver(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['drivers'] }),
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
            <CheckCircle size={14} /> Approved
          </span>
        )
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400">
            <XCircle size={14} /> Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400">
            <Clock size={14} /> Pending
          </span>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Drivers</h1>
        <p className="text-slate-400 mt-1">Manage and verify drivers</p>
      </div>

      {/* Drivers List */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <Loader2 size={32} className="animate-spin text-primary-500 mx-auto" />
          </div>
        ) : drivers?.data?.length === 0 ? (
          <div className="p-8 text-center">
            <Car size={48} className="text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No drivers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left p-4 text-sm font-medium text-slate-400">Driver</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-400">License</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-400">Vehicle</th>
                  <th className="text-left p-4 text-sm font-medium text-slate-400">Status</th>
                  <th className="text-right p-4 text-sm font-medium text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {drivers?.data?.map((driver: any) => (
                  <tr key={driver.id || driver.userId} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                          <Car size={20} className="text-primary-400" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{driver.name}</p>
                          <p className="text-sm text-slate-400">{driver.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-300">{driver.licenseNumber}</td>
                    <td className="p-4">
                      {driver.car && (
                        <div>
                          <p className="text-white">{driver.car.color} {driver.car.model}</p>
                          <p className="text-sm text-slate-400">{driver.car.plateNumber}</p>
                        </div>
                      )}
                    </td>
                    <td className="p-4">
                      {getStatusBadge(driver.verificationStatus)}
                    </td>
                    <td className="p-4 text-right">
                      {driver.verificationStatus === 'PENDING' && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => approveMutation.mutate(driver.id)}
                            disabled={approveMutation.isPending}
                            className="px-3 py-1 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 text-sm font-medium transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => rejectMutation.mutate(driver.id)}
                            disabled={rejectMutation.isPending}
                            className="px-3 py-1 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 text-sm font-medium transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

