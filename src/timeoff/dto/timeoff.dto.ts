import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class RequestTimeOffDto {
    @IsString()
    @IsNotEmpty()
    employeeId!: string;

    @IsString()
    @IsNotEmpty()
    locationId!: string;

    @Type(() => Number) //It converts to a number because it can come as a string from the body 
    @IsNumber()
    @Min(1)
    days!: number;
}