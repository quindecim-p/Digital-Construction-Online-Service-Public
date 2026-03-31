package com.project.Houses.service;

import com.project.Houses.dto.buildrequest.BuildRequestCreateDto;
import com.project.Houses.dto.buildrequest.BuildRequestDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface BuildRequestService {
    Long createRequest(BuildRequestCreateDto dto, MultipartFile image);
    List<BuildRequestDto> getPendingRequests();
    List<BuildRequestDto> getMyRequests();
    UUID acceptRequest(Long requestId);
    void cancelRequest(Long requestId);
}