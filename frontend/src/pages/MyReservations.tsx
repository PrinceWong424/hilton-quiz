import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_MY_RESERVATIONS } from '../graphql/queries';
import { DELETE_RESERVATION, UPDATE_RESERVATION } from '../graphql/mutations';
import { toast } from 'sonner';
import { useAuthStore } from '../store/auth';

interface Reservation {
  _id: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  tableSize: number;
  arrivalTime: string;
  status: 'REQUESTED' | 'APPROVED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
}

const statusColors = {
  REQUESTED: 'status-pending',
  APPROVED: 'status-confirmed',
  CANCELLED: 'status-cancelled',
  COMPLETED: 'status-completed',
};

const statusLabels = {
  REQUESTED: '待确认',
  APPROVED: '已确认',
  CANCELLED: '已取消',
  COMPLETED: '已完成',
};

export const MyReservations: React.FC = () => {
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    arrivalTime: '',
    tableSize: 1
  });
  
  const { isAuthenticated } = useAuthStore();
  const { data, loading, error, refetch } = useQuery(GET_MY_RESERVATIONS, {
    skip: !isAuthenticated,
  });


  const [deleteReservation] = useMutation(DELETE_RESERVATION, {
    refetchQueries: [{ query: GET_MY_RESERVATIONS }],
    awaitRefetchQueries: true,
  });
  const [updateReservation] = useMutation(UPDATE_RESERVATION, {
    refetchQueries: [{ query: GET_MY_RESERVATIONS }],
    awaitRefetchQueries: true,
  });

  const reservations: Reservation[] = data?.getMyReservations || [];

  const handleCancelReservation = async (reservationId: string) => {
    try {
      await deleteReservation({
      variables: { id: reservationId },
    });
      toast.success('预订已删除');
      setShowCancelModal(false);
      setSelectedReservation(null);
    } catch {
      toast.error('删除预订失败，请重试');
    }
  };

  const handleUpdateReservation = async () => {
    if (!selectedReservation) return;
    
    try {
      await updateReservation({
        variables: {
          id: selectedReservation._id,
          input: {
            arrivalTime: new Date(editFormData.arrivalTime),
            tableSize: editFormData.tableSize
          }
        }
      });

      toast.success('预订已更新');
      setShowEditModal(false);
      setSelectedReservation(null);
    } catch (error: unknown) {
      const errorMessage = error && typeof error === 'object' && 'message' in error ? String(error.message) : '更新预订失败，请重试';
      toast.error(errorMessage);
    }
  };

  const openEditModal = (reservation: Reservation) => {
    setSelectedReservation(reservation);
  
    const arrivalDate = new Date(reservation.arrivalTime);
    const formattedDateTime = arrivalDate.toISOString().slice(0, 16);
    setEditFormData({
      arrivalTime: formattedDateTime,
      tableSize: reservation.tableSize
    });
    setShowEditModal(true);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const canCancelReservation = (reservation: Reservation) => {
    return (
      reservation.status === 'REQUESTED' || reservation.status === 'APPROVED'
    );
  };

  const canEditReservation = (reservation: Reservation) => {
    return (
      reservation.status === 'REQUESTED' 
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card">
          <div className="card-body text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">我的预订</h1>
            <p className="text-gray-600 mb-6">请先登录以查看您的预订信息</p>
            <a href="/login" className="btn btn-primary">
              立即登录
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="text-center text-gray-600">加载中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-red-600 mb-4">加载预订信息失败</p>
          <button onClick={() => refetch()} className="btn btn-primary">
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">我的预订</h1>
      


      {reservations.length === 0 ? (
        <div className="card">
          <div className="card-body text-center">
            <p className="text-gray-600 mb-6">暂无预订</p>
            <a href="/book" className="btn btn-primary">
              立即预订
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {reservations.map((reservation) => (
            <div key={reservation._id} className="card">
              <div className="card-body">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{reservation.guestName}</h3>
                  <span className={`status-badge ${statusColors[reservation.status]}`}>
                    {statusLabels[reservation.status]}
                  </span>
                </div>
                        
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <p className="text-gray-600">日期: {formatDate(reservation.arrivalTime)}</p>
                  <p className="text-gray-600">时间: {formatTime(reservation.arrivalTime)}</p>
                  <p className="text-gray-600">人数: {reservation.tableSize} 人</p>
                  <p className="text-gray-600">电话: {reservation.guestPhone}</p>
                  <p className="text-gray-600 md:col-span-2">邮箱: {reservation.guestEmail}</p>
                </div>
                      
                <div className="flex gap-2 mt-4">
                  {canEditReservation(reservation) && (
                    <button
                      onClick={() => openEditModal(reservation)}
                      className="btn btn-primary"
                    >
                      修改预订
                    </button>
                  )}
                  {canCancelReservation(reservation) && (
                    <button
                      onClick={() => {
                        setSelectedReservation(reservation);
                        setShowCancelModal(true);
                      }}
                      className="btn btn-danger"
                    >
                      取消预订
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCancelModal && selectedReservation && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-body">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">确认取消预订</h3>
              <p className="text-gray-600 mb-4">您确定要取消以下预订吗？</p>
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <p className="font-medium text-gray-900">{selectedReservation.guestName}</p>
                <p className="text-gray-600">{formatDate(selectedReservation.arrivalTime)} {formatTime(selectedReservation.arrivalTime)}</p>
                <p className="text-gray-600">{selectedReservation.tableSize} 人</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    setSelectedReservation(null);
                  }}
                  className="btn btn-secondary flex-1"
                >
                  保留预订
                </button>
                <button
                  onClick={() => handleCancelReservation(selectedReservation._id)}
                  className="btn btn-danger flex-1"
                >
                  确认取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedReservation && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-body">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">修改预订</h3>
              <div className="space-y-4 mb-6">
                <div>
                  <label htmlFor="editArrivalTime" className="form-label">预订时间</label>
                  <input
                    type="datetime-local"
                    id="editArrivalTime"
                    value={editFormData.arrivalTime}
                    onChange={(e) => setEditFormData({
                      ...editFormData,
                      arrivalTime: e.target.value
                    })}
                    className="form-input"
                    min={new Date().toISOString().slice(0, 16)}
                  />
                </div>
                <div>
                  <label htmlFor="editTableSize" className="form-label">人数</label>
                  <select
                    id="editTableSize"
                    value={editFormData.tableSize}
                    onChange={(e) => setEditFormData({
                      ...editFormData,
                      tableSize: parseInt(e.target.value)
                    })}
                    className="form-input"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                      <option key={num} value={num}>
                        {num} 人
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedReservation(null);
                  }}
                  className="btn btn-secondary flex-1"
                >
                  取消
                </button>
                <button
                  onClick={handleUpdateReservation}
                  className="btn btn-primary flex-1"
                >
                  确认修改
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};