package com.project.Houses.service;

import com.project.Houses.dto.chat.DealInfoDto;

import java.util.UUID;

public interface DealService {
    DealInfoDto getDealInfo(UUID chatId);
    void closeDeal(UUID chatId);
    void reopenDeal(UUID chatId);
}
