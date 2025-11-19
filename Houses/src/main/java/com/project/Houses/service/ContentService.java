package com.project.Houses.service;

import com.project.Houses.dto.content.FaqDto;
import com.project.Houses.dto.content.SiteContentDto;
import java.util.List;
import java.util.Map;

public interface ContentService {
    List<FaqDto> getFaqItems();
    List<FaqDto> updateFaqItems(List<FaqDto> faqDtos);
    Map<String, String> getContacts();
    SiteContentDto updateContent(SiteContentDto contentDto);
}