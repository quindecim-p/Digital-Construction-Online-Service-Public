package com.project.Houses.service.impl;

import com.project.Houses.dto.content.FaqDto;
import com.project.Houses.dto.content.SiteContentDto;
import com.project.Houses.entity.FaqItem;
import com.project.Houses.entity.SiteContent;
import com.project.Houses.repository.FaqRepository;
import com.project.Houses.repository.SiteContentRepository;
import com.project.Houses.service.ContentService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class ContentServiceImpl implements ContentService {

    private final FaqRepository faqRepository;
    private final SiteContentRepository siteContentRepository;
    private final ModelMapper modelMapper;
    private static final List<String> CONTACT_KEYS = List.of("CONTACTS_ADDRESS", "CONTACTS_PHONE", "CONTACTS_EMAIL");

    @Override
    public List<FaqDto> getFaqItems() {
        return faqRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(item -> modelMapper.map(item, FaqDto.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public List<FaqDto> updateFaqItems(List<FaqDto> faqDtos) {
        faqRepository.deleteAll();

        List<FaqItem> newItems = IntStream.range(0, faqDtos.size())
                .mapToObj(i -> {
                    FaqDto dto = faqDtos.get(i);
                    FaqItem item = new FaqItem();
                    item.setQuestion(dto.getQuestion());
                    item.setAnswer(dto.getAnswer());
                    item.setDisplayOrder(i);

                    return item;
                })
                .collect(Collectors.toList());

        faqRepository.saveAll(newItems);

        return getFaqItems();
    }

    @Override
    public Map<String, String> getContacts() {
        return siteContentRepository.findAllById(CONTACT_KEYS).stream()
                .collect(Collectors.toMap(SiteContent::getId, SiteContent::getContent));
    }

    @Override
    @Transactional
    public SiteContentDto updateContent(SiteContentDto contentDto) {
        SiteContent content = modelMapper.map(contentDto, SiteContent.class);
        siteContentRepository.save(content);
        return contentDto;
    }
}