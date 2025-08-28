import React, { useState, useMemo } from "react";
import { useQuery, useMutation } from "@apollo/client";
import { GET_ALL_RESERVATIONS } from "../graphql/queries";
import {
	APPROVE_RESERVATION,
	CANCEL_RESERVATION,
	COMPLETE_RESERVATION,
} from "../graphql/mutations";
import { toast } from "sonner";

interface Reservation {
	_id: string;
	guestName: string;
	guestPhone: string;
	guestEmail: string;
	tableSize: number;
	arrivalTime: string;
	status: "REQUESTED" | "APPROVED" | "CANCELLED" | "COMPLETED";
	createdAt: string;
	user?: {
		_id: string;
		name: string;
		email: string;
	};
}

const statusColors = {
	REQUESTED: "status-pending",
	APPROVED: "status-confirmed",
	CANCELLED: "status-cancelled",
	COMPLETED: "status-completed",
};

const statusLabels = {
	REQUESTED: "待确认",
	APPROVED: "已确认",
	CANCELLED: "已取消",
	COMPLETED: "已完成",
};

export const AdminPanel: React.FC = () => {
	const [statusFilter, setStatusFilter] = useState<string>("ALL");
	const [dateFilter, setDateFilter] = useState<string>("");

	const filter = useMemo(() => {
		const filterObj: {
			status?: string;
			startDate?: Date;
			endDate?: Date;
		} = {};

		if (statusFilter && statusFilter !== "ALL") {
			filterObj.status = statusFilter;
		}

		if (dateFilter && dateFilter.trim() !== "") {
			filterObj.startDate = new Date(dateFilter + "T00:00:00.000Z");
			filterObj.endDate = new Date(dateFilter + "T23:59:59.999Z");
		}

		return filterObj;
	}, [statusFilter, dateFilter]);

	const { data, loading, refetch } = useQuery(GET_ALL_RESERVATIONS, {
		variables: {
			filter: filter,
		},
		fetchPolicy: "no-cache",
		notifyOnNetworkStatusChange: true,
	});

	const [approveReservation] = useMutation(APPROVE_RESERVATION);
	const [cancelReservation] = useMutation(CANCEL_RESERVATION);
	const [completeReservation] = useMutation(COMPLETE_RESERVATION);

	const reservations: Reservation[] = data?.getAllReservations || [];

	const handleReservationAction = async (
		reservationId: string,
		action: "approve" | "cancel" | "complete"
	) => {
		try {
			switch (action) {
				case "approve":
					await approveReservation({
						variables: { id: reservationId },
					});
					toast.success("预订已确认");
					break;
				case "cancel":
					await cancelReservation({
						variables: { id: reservationId },
					});
					toast.success("预订已取消");
					break;
				case "complete":
					await completeReservation({
						variables: { id: reservationId },
					});
					toast.success("预订已完成");
					break;
			}
			refetch();
		} catch {
			toast.error("操作失败，请重试");
		}
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("zh-CN", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	const formatTime = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleTimeString("zh-CN", {
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	return (
		<div className="container py-12">
			<h1 className="page-title">管理面板</h1>

			{/* 预订管理 */}
			<div className="card">
				<div className="card-body">
					<div className="filter-group">
						<select
							value={statusFilter}
							onChange={(e) => setStatusFilter(e.target.value)}
							className="form-input"
						>
							<option value="ALL">所有状态</option>
							<option value="REQUESTED">待确认</option>
							<option value="APPROVED">已确认</option>
							<option value="CANCELLED">已取消</option>
							<option value="COMPLETED">已完成</option>
						</select>
						<input
							type="date"
							value={dateFilter}
							onChange={(e) => setDateFilter(e.target.value)}
							placeholder="选择日期"
							className="form-input"
						/>
					</div>

					{loading ? (
						<div className="loading-container">
							<div className="loading-text">加载中...</div>
						</div>
					) : (
						<div className="reservation-list">
							{reservations.map((reservation) => (
								<div key={reservation._id} className="card">
									<div className="card-body">
										<div className="reservation-header">
											<h3 className="reservation-name">
												{reservation.guestName}
											</h3>
											<span
												className={
													statusColors[
														reservation.status
													]
												}
											>
												{
													statusLabels[
														reservation.status
													]
												}
											</span>
										</div>
										<div className="reservation-details">
											<div className="detail-group">
												<p className="detail-item">
													日期:{" "}
													{formatDate(
														reservation.arrivalTime
													)}
												</p>
												<p className="detail-item">
													时间:{" "}
													{formatTime(
														reservation.arrivalTime
													)}
												</p>
												<p className="detail-item">
													人数:{" "}
													{reservation.tableSize} 人
												</p>
											</div>
											<div className="detail-group">
												<p className="detail-item">
													电话:{" "}
													{reservation.guestPhone}
												</p>
												<p className="detail-item">
													邮箱:{" "}
													{reservation.guestEmail}
												</p>
												{reservation.user && (
													<p className="detail-item">
														用户：
														{reservation.user.name}{" "}
														(
														{reservation.user.email}
														)
													</p>
												)}
											</div>
										</div>
										<div className="action-buttons">
											{reservation.status ===
												"REQUESTED" && (
												<>
													<button
														onClick={() =>
															handleReservationAction(
																reservation._id,
																"approve"
															)
														}
														className="btn btn-success"
													>
														确认
													</button>
													<button
														onClick={() =>
															handleReservationAction(
																reservation._id,
																"cancel"
															)
														}
														className="btn btn-danger"
													>
														取消
													</button>
												</>
											)}
											{reservation.status ===
												"APPROVED" && (
												<>
													<button
														onClick={() =>
															handleReservationAction(
																reservation._id,
																"complete"
															)
														}
														className="btn btn-primary"
													>
														完成
													</button>
													<button
														onClick={() =>
															handleReservationAction(
																reservation._id,
																"cancel"
															)
														}
														className="btn btn-danger"
													>
														取消
													</button>
												</>
											)}
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};
