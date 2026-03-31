package com.project.Houses.enums;

public enum ApplicationStatus {
    /**
     * Заявка подана покупателем и ожидает рассмотрения
     */
    PENDING,

    /**
     * Заявка одобрена подрядчиком
     */
    APPROVED,

    /**
     * Заявка отклонена подрядчиком
     */
    REJECTED,

    /**
     * Заявка отменена самим покупателем
     */
    CANCELLED,

    /**
     * Заявка закрыта одной из сторон
     */
    CLOSED
}