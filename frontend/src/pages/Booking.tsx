import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@apollo/client';
import { CREATE_RESERVATION } from '../graphql/mutations';
import { useAuthStore } from '../store/auth';
import { toast } from 'sonner';

interface BookingFormData {
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  tableSize: number;
  arrivalTime: string;
}

export const Booking: React.FC = () => {
  const [formData, setFormData] = useState<BookingFormData>({
    guestName: '',
    guestPhone: '',
    guestEmail: '',
    tableSize: 1,
    arrivalTime: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const [createReservation] = useMutation(CREATE_RESERVATION);

  // 如果用户已登录，自动填充用户信息
  React.useEffect(() => {
    if (isAuthenticated && user) {
      const newFormData = {
         guestName: user.name || '',
         guestEmail: user.email || '',
         guestPhone: user.phone || '',
         tableSize: 1,
         arrivalTime: '',
       };
      
      setFormData(newFormData);
    }
  }, [isAuthenticated, user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'tableSize' ? parseInt(value) : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { guestName, guestPhone, guestEmail, tableSize, arrivalTime } = formData;

    if (!guestName || !guestPhone || !guestEmail || !tableSize || !arrivalTime) {
      toast.error('请填写所有必填字段');
      return;
    }

    // 验证预订时间
    const reservationDateTime = new Date(arrivalTime);
    if (reservationDateTime <= new Date()) {
      toast.error('预订时间必须是未来时间');
      return;
    }

    setIsLoading(true);

    try {
      const mutationInput = {
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim(),
        tableSize: Number(tableSize),
        arrivalTime: reservationDateTime.toISOString(),
      };

      const result = await createReservation({
        variables: {
          input: mutationInput,
        },
      });

      if (result?.data?.createReservation) {
        toast.success('预订成功！我们会尽快确认您的预订');
        if (isAuthenticated) {
          navigate('/my-reservations');
        } else {
          navigate('/');
        }
      }
    } catch (error: unknown) {
      // 显示更具体的错误信息
      if (error && typeof error === 'object' && 'graphQLErrors' in error && Array.isArray(error.graphQLErrors) && error.graphQLErrors.length > 0) {
        const graphQLError = error.graphQLErrors[0];
        toast.error(`预订失败: ${graphQLError.message}`);
      } else if (error && typeof error === 'object' && 'networkError' in error && error.networkError) {
        toast.error('网络错误，请检查网络连接');
      } else {
        toast.error('预订失败，请重试');
      }
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="container py-12">
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="card-body">
            <h1 className="form-title">餐桌预订</h1>
            <form onSubmit={handleSubmit} className="form">
              <div>
                <label htmlFor="guestName" className="form-label">姓名</label>
                <input
                  type="text"
                  id="guestName"
                  name="guestName"
                  required
                  value={formData.guestName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入客人姓名"
                />
              </div>

              <div>
                <label htmlFor="guestPhone" className="form-label">手机号</label>
                <input
                  type="tel"
                  id="guestPhone"
                  name="guestPhone"
                  required
                  value={formData.guestPhone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入手机号码"
                />
              </div>

              <div>
                <label htmlFor="guestEmail" className="form-label">邮箱</label>
                <input
                  type="email"
                  id="guestEmail"
                  name="guestEmail"
                  required
                  value={formData.guestEmail}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="请输入邮箱地址"
                />
              </div>

              <div>
                <label htmlFor="tableSize" className="form-label">人数</label>
                <select
                  id="tableSize"
                  name="tableSize"
                  required
                  value={formData.tableSize}
                  onChange={handleChange}
                  className="form-input"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                    <option key={num} value={num}>
                      {num} 人
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="arrivalTime" className="form-label">预订时间</label>
                <input
                  type="datetime-local"
                  id="arrivalTime"
                  name="arrivalTime"
                  required
                  value={formData.arrivalTime}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>

              <div className="button-group">
                <button type="button" onClick={() => navigate('/')} className="btn btn-secondary btn-flex">
                  取消
                </button>
                <button type="submit" disabled={isLoading} className="btn btn-primary btn-flex">
                  {isLoading ? '提交中...' : '确认预订'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};