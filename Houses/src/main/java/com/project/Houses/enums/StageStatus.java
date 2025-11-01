package com.project.Houses.enums;

public enum StageStatus {
    /**
     * Этап запланирован, но работы еще не начались
     */
    PLANNED,

    /**
     * Работы по этапу ведутся в данный момент
     */
    IN_PROGRESS,

    /**
     * Этап успешно завершен
     */
    COMPLETED,

    /**
     * Выполнение этапа задерживается
     */
    DELAYED,

    /**
     * Работы по этапу приостановлены
     */
    ON_HOLD
}