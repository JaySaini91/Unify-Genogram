/* eslint-disable no-var */
declare global {
    var isNullOrEmpty: (value: any) => boolean;
    var valueByPath: (value: any, path: string, defaultValue?: any) => any;
    var inherits: (baseClass: any) => any;
    var mergeObjects: (dest: any, src: any, propertiesExcluded?: string[]) => any;
    var newGuid: () => string;
    var hasProperty: (value: any, property: string) => any;
    var take: (arrayValue: any[], count: number) => any[];
    var areArraysEqual: (array1: any[], array2: any[], valueProperty: string) => boolean;
    var areValuesEqual: (val1: any, val2: any, valueProperty: string) => boolean;
    var addStyles: (css: string) => any;
    var parseParamData: (dataUrl?: string) => any;
    var getTopWindow: () => any;

    interface Array<T> {
        addRange(arrayToAdd: T[]): void;
        remove(item: T): void;
        clear(): void;
        groupBy(key: string): Map<string, T[]>;
    }

    interface Date {
        getDateByOffset: (offset: number, offsetType?: string) => Date;
        toDatePartString(): string;
        toAuDateString(): string;
    }
    
    interface console {
        log(msg: any): void;
    }

    interface DateParseResult {
        isValid: boolean;
        year?: number;
        month?: number;
        date?: number;
        jsDate?: Date;
        message?: string;
     }
     
    interface DateConstructor {
        today: () => Date;
        yesterday: () => Date;
        tomorrow: () => Date;
        getDate: () => Date;
        getDateOnly: () => Date;
        getOffsetType: (value: string) => string;
        getDateByOffset: (offset: number, offsetType?: string, date?: Date| null | undefined, asLimit?: number) => Date;
        parseOffset: (offset: number, defaultType: string) => any;
        toAuDateString: (dateValue: Date) => string;
        parseDate: (dateText: string) => DateParseResult;
        isLeapYear: (year: number) => boolean;
        getDaysInMonth: (year: number, month: number) => number;
        utcStringToLocalDateString(dateString: string): string
        utcStringToLocalDate(stringDate: string): Date
        stripOffTime(dateString: string): string;
        asAuDateString(dateValue: Date): string;
        dateToIsoString(dateValue: Date): string;
    }
}

export default global;