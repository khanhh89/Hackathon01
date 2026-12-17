package com.pawcare.dto;

/** nights is an Object so that 2.5 or "2" are rejected instead of being silently converted. */
public record CreateStayRequest(String petName, String ownerName, String kennelType, String checkInDate, Object nights) {
}
