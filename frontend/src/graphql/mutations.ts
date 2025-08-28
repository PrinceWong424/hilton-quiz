import { gql } from '@apollo/client';




export const CREATE_RESERVATION = gql`
  mutation CreateReservation($input: CreateReservationInput!) {
    createReservation(input: $input) {
      _id
      guestName
      guestPhone
      guestEmail
      tableSize
      arrivalTime
      status
      createdAt
      userId
    }
  }
`;

export const UPDATE_RESERVATION = gql`
  mutation UpdateReservation($id: String!, $input: UpdateReservationInput!) {
    updateReservation(id: $id, input: $input) {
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

export const DELETE_RESERVATION = gql`
  mutation DeleteReservation($id: String!) {
    deleteReservation(id: $id)
  }
`;

export const APPROVE_RESERVATION = gql`
  mutation ApproveReservation($id: String!) {
    approveReservation(id: $id) {
      _id
      status
    }
  }
`;

export const CANCEL_RESERVATION = gql`
  mutation CancelReservation($id: String!) {
    cancelReservation(id: $id) {
      _id
      status
    }
  }
`;

export const COMPLETE_RESERVATION = gql`
  mutation CompleteReservation($id: String!) {
    completeReservation(id: $id) {
      _id
      status
    }
  }
`;