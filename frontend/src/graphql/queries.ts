import { gql } from '@apollo/client';


export const GET_CURRENT_USER = gql`
  query GetCurrentUser {
    getCurrentUser {
      _id
      email
      name
      phone
      role
    }
  }
`;




export const GET_MY_RESERVATIONS = gql`
  query GetMyReservations {
    getMyReservations {
      _id
      guestName
      guestPhone
      guestEmail
      tableSize
      arrivalTime
      status
      createdAt
    }
  }
`;

export const GET_ALL_RESERVATIONS = gql`
  query GetAllReservations($filter: ReservationFilterInput) {
    getAllReservations(filter: $filter) {
      _id
      guestName
      guestPhone
      guestEmail
      tableSize
      arrivalTime
      status
      createdAt
      user {
        name
        email
      }
    }
  }
`;