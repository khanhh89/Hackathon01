package com.pawcare.controller;

import com.pawcare.dto.CompleteStayRequest;
import com.pawcare.dto.CreateStayRequest;
import com.pawcare.dto.RescheduleRequest;
import com.pawcare.dto.RescheduleResponse;
import com.pawcare.model.RescheduleLog;
import com.pawcare.model.Stay;
import com.pawcare.service.StayService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stays")
public class StayController {
  private final StayService stayService;

  public StayController(StayService stayService) {
    this.stayService = stayService;
  }

  @GetMapping
  public List<Stay> search(@RequestParam(required = false) String petName,
      @RequestParam(required = false) String status) {
    return stayService.search(petName, status);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Stay create(@RequestBody CreateStayRequest request) {
    return stayService.create(request);
  }

  @PostMapping("/{id}/cancel")
  public Stay cancel(@PathVariable Long id) {
    return stayService.cancel(id);
  }

  @PostMapping("/{id}/reschedule")
  public RescheduleResponse reschedule(@PathVariable Long id, @RequestBody RescheduleRequest request) {
    return stayService.reschedule(id, request.newCheckInDate());
  }

  @GetMapping("/{id}/history")
  public List<RescheduleLog> history(@PathVariable Long id) {
    return stayService.history(id);
  }

  @PostMapping("/{id}/complete")
  public Stay complete(@PathVariable Long id, @RequestBody(required = false) CompleteStayRequest request) {
    return stayService.complete(id, request == null ? null : request.loyaltyCode());
  }
}
