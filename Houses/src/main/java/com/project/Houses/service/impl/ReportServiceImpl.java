package com.project.Houses.service.impl;

import com.project.Houses.dto.report.ReportCreateDto;
import com.project.Houses.dto.report.ReportDto;
import com.project.Houses.entity.Report;
import com.project.Houses.entity.User;
import com.project.Houses.enums.ReportStatus;
import com.project.Houses.repository.ReportRepository;
import com.project.Houses.repository.UserRepository;
import com.project.Houses.service.ReportService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public void createReport(ReportCreateDto reportDto) {
        User currentUser = getCurrentUser();
        Report report = new Report();
        report.setAuthor(currentUser);
        report.setContent(reportDto.getContent());
        reportRepository.save(report);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReportDto> getReportsByStatus(ReportStatus status) {
        return reportRepository.findAllByStatusOrderByCreatedAtDesc(status).stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReportDto resolveReport(Long reportId) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new EntityNotFoundException("Сообщение с ID " + reportId + " не найдено"));
        report.setStatus(ReportStatus.RESOLVED);
        report.setResolvedAt(LocalDateTime.now());
        Report savedReport = reportRepository.save(report);
        return convertToDto(savedReport);
    }

    private User getCurrentUser() {
        String login = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByLogin(login)
                .orElseThrow(() -> new IllegalStateException("Пользователь не аутентифицирован"));
    }

    private ReportDto convertToDto(Report report) {
        ReportDto dto = modelMapper.map(report, ReportDto.class);
        dto.setAuthorLogin(report.getAuthor().getLogin());
        return dto;
    }
}