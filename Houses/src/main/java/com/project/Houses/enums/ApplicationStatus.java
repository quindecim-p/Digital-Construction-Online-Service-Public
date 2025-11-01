package com.project.Houses.enums;

public enum ApplicationStatus {
    /**
     * Заявка подана покупателем и ожидает рассмотрения
     */
    SUBMITTED,

    /**
     * Риелтор рассматривает заявку
     */
    UNDER_REVIEW,

    /**
     * Заявка одобрена риелтором
     */
    APPROVED,

    /**
     * Заявка отклонена риелтором
     */
    REJECTED,

    /**
     * Заявка отменена самим покупателем
     */
    CANCELLED
}