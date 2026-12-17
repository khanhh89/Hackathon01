package com.pawcare.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "kennel_locks")
public class KennelLock {
  @Id
  @Enumerated(EnumType.STRING)
  @Column(name = "kennel_type", length = 10, columnDefinition = "varchar(10)")
  private KennelType kennelType;
}
