package com.pawcare.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "stays")
public class Stay {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 100)
  private String petName;

  @Column(nullable = false, length = 100)
  private String ownerName;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "varchar(10)")
  private KennelType kennelType;

  @Column(nullable = false)
  private LocalDate checkInDate;

  @Column(nullable = false)
  private int nights;

  @Column(nullable = false)
  private int totalPrice;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, columnDefinition = "varchar(20)")
  private StayStatus status;

  @Column(nullable = false)
  private int rescheduleCount;

  @Column(nullable = false)
  private int totalFee;

  @Column(nullable = false)
  private int discount;

  /** Null until the stay is completed. */
  private Integer finalAmount;

  protected Stay() {
  }

  public Stay(String petName, String ownerName, KennelType kennelType, LocalDate checkInDate, int nights) {
    this.petName = petName;
    this.ownerName = ownerName;
    this.kennelType = kennelType;
    this.checkInDate = checkInDate;
    this.nights = nights;
    this.totalPrice = kennelType.getPricePerNight() * nights;
    this.status = StayStatus.BOOKED;
  }

  public void reschedule(LocalDate newDate, int fee) {
    this.checkInDate = newDate;
    this.rescheduleCount++;
    this.totalFee += fee;
  }

  public void complete(int appliedDiscount) {
    this.discount = appliedDiscount;
    this.finalAmount = totalPrice + totalFee - appliedDiscount;
    this.status = StayStatus.COMPLETED;
  }

  public void cancel() {
    this.status = StayStatus.CANCELLED;
  }

  public Long getId() { return id; }
  public String getPetName() { return petName; }
  public String getOwnerName() { return ownerName; }
  public KennelType getKennelType() { return kennelType; }
  public LocalDate getCheckInDate() { return checkInDate; }
  public int getNights() { return nights; }
  public int getTotalPrice() { return totalPrice; }
  public StayStatus getStatus() { return status; }
  public int getRescheduleCount() { return rescheduleCount; }
  public int getTotalFee() { return totalFee; }
  public int getDiscount() { return discount; }
  public Integer getFinalAmount() { return finalAmount; }
}
