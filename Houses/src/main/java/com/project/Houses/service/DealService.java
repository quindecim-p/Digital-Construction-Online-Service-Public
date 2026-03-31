package com.project.Houses.service;

import com.project.Houses.dto.chat.DealInfoDto;
import com.project.Houses.enums.DealCloseReason;

import java.util.UUID;

public interface DealService {
    DealInfoDto getDealInfo(UUID chatId);
    void closeDeal(UUID chatId, DealCloseReason reason);
    void reopenDeal(UUID chatId);
}
