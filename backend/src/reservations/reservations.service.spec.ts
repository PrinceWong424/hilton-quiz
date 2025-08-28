import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsService } from './reservations.service';
import { getModelToken } from '@nestjs/mongoose';
import { Reservation } from './schemas/reservation.schema';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Model, Types } from 'mongoose';

const mockReservationModel = {
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  exec: jest.fn(),
  populate: jest.fn(),
  countDocuments: jest.fn(),
};

describe('ReservationsService', () => {
  let service: ReservationsService;
  let model: Model<Reservation>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: getModelToken(Reservation.name),
          useValue: mockReservationModel,
        },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
    model = module.get<Model<Reservation>>(getModelToken(Reservation.name));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createReservationDto = {
      guestName: 'John Doe',
      guestEmail: 'john@example.com',
      guestPhone: '+1234567890',
      tableSize: 4,
      arrivalTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      specialRequests: 'Window seat',
    };

    const userId = new Types.ObjectId('507f1f77bcf86cd799439011').toString();

    it('should create a reservation successfully', async () => {
      const savedReservation = {
        _id: 'reservation123',
        ...createReservationDto,
        userId,
        status: 'CONFIRMED',
        createdAt: new Date(),
      };

      mockReservationModel.countDocuments.mockResolvedValue(0); // No conflicts
      mockReservationModel.create.mockResolvedValue(savedReservation);

      const result = await service.create(createReservationDto, userId);

      expect(mockReservationModel.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...createReservationDto,
          userId: expect.any(Types.ObjectId),
          status: 'REQUESTED',
        }),
      );
      expect(result).toEqual(savedReservation);
    });

    it('should throw BadRequestException for past date', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);

      const invalidDto = {
        ...createReservationDto,
        arrivalTime: pastDate,
      };

      await expect(service.create(invalidDto, userId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findByUser', () => {
    const userId = new Types.ObjectId('507f1f77bcf86cd799439011').toString();

    it('should return user reservations', async () => {
      const reservations = [
        {
          _id: 'reservation1',
          guestName: 'Guest',
          status: 'CONFIRMED',
          userId,
        },
        {
          _id: 'reservation2',
          guestName: 'Guest',
          status: 'PENDING',
          userId,
        },
      ];

      const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(reservations),
      };

      mockReservationModel.find.mockReturnValue(mockQuery);

      const result = await service.findByUser(userId);

      expect(mockReservationModel.find).toHaveBeenCalledWith({ userId });
      expect(mockQuery.sort).toHaveBeenCalledWith({ arrivalTime: -1 });
      expect(result).toEqual(reservations);
    });
  });

  describe('findAll', () => {
    it('should return all reservations with filters', async () => {
      const filters = { status: 'CONFIRMED' };
      const reservations = [
        {
          _id: 'reservation1',
          status: 'CONFIRMED',
        },
      ];

      const mockQuery = {
        populate: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        exec: jest.fn().mockResolvedValue(reservations),
      };

      mockReservationModel.find.mockReturnValue(mockQuery);

      const result = await service.findAll(filters);

      expect(mockReservationModel.find).toHaveBeenCalledWith(filters);
      expect(mockQuery.populate).toHaveBeenCalledWith(
        'userId',
        'name email phone',
      );
      expect(mockQuery.sort).toHaveBeenCalledWith({ arrivalTime: 1 });
      expect(result).toEqual(reservations);
    });
  });

  describe('updateStatus', () => {
    const reservationId = 'reservation123';
    const newStatus = 'COMPLETED';

    it('should update reservation status successfully', async () => {
      const updatedReservation = {
        _id: reservationId,
        status: newStatus,
      };

      mockReservationModel.findByIdAndUpdate.mockResolvedValue(
        updatedReservation,
      );

      const result = await service.updateStatus(reservationId, newStatus);

      expect(mockReservationModel.findByIdAndUpdate).toHaveBeenCalledWith(
        reservationId,
        { status: newStatus, updatedAt: expect.any(Date) },
        { new: true },
      );
      expect(result).toEqual(updatedReservation);
    });

    it('should throw NotFoundException if reservation not found', async () => {
      mockReservationModel.findByIdAndUpdate.mockResolvedValue(null);

      await expect(
        service.updateStatus(reservationId, newStatus),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('cancel', () => {
    const reservationId = 'reservation123';
    const userId = new Types.ObjectId('507f1f77bcf86cd799439011').toString();

    it('should cancel reservation successfully', async () => {
      const reservation = {
        _id: reservationId,
        userId,
        status: 'CONFIRMED',
        arrivalTime: new Date(Date.now() + 5 * 60 * 60 * 1000), // 5 hours from now
      };

      const updatedReservation = {
        ...reservation,
        status: 'CANCELLED',
      };

      mockReservationModel.findById.mockResolvedValue(reservation);
      const mockQuery = {
        exec: jest.fn().mockResolvedValue(updatedReservation),
      };
      mockReservationModel.findByIdAndUpdate.mockReturnValue(mockQuery);

      const result = await service.cancel(reservationId, userId);

      expect(mockReservationModel.findById).toHaveBeenCalledWith(reservationId);
      expect(mockReservationModel.findByIdAndUpdate).toHaveBeenCalledWith(
        reservationId,
        { status: 'CANCELLED', updatedAt: expect.any(Date) },
        { new: true },
      );
      expect(result).toEqual(updatedReservation);
    });

    it('should throw NotFoundException if reservation not found', async () => {
      mockReservationModel.findById.mockResolvedValue(null);

      await expect(service.cancel(reservationId, userId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
