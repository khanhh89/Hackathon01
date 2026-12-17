package com.pawcare.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "reschedule_logs")
public class RescheduleLog {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private Long stayId;

  @Column(nullable = false)
  private LocalDate oldDate;

  @Column(nullable = false)
  private LocalDate newDate;

  @Column(nullable = false)
  private int daysNotice;

  @Column(nullable = false)
  private int fee;

  @Column(nullable = false)
  private LocalDate changedOn;

  protected RescheduleLog() {
  }

  public RescheduleLog(Long stayId, LocalDate oldDate, LocalDate newDate, int daysNotice, int fee, LocalDate changedOn) {
    this.stayId = stayId;
    this.oldDate = oldDate;
    this.newDate = newDate;
    this.daysNotice = daysNotice;
    this.fee = fee;
    this.changedOn = changedOn;
  }

  public Long getId() { return id; }
  public Long getStayId() { return stayId; }
  public LocalDate getOldDate() { return oldDate; }
  public LocalDate getNewDate() { return newDate; }
  public int getDaysNotice() { return daysNotice; }
  public int getFee() { return fee; }
  public LocalDate getChangedOn() { return changedOn; }
}
