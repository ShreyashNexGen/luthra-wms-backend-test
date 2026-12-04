import { Injectable } from '@nestjs/common';
import { EventLog } from './entities/event-log.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { searchLogDto } from './dto/search-log.dto';
import { paginationDto } from '../paginationDto/pagination.dto';

@Injectable()
export class EventLogService {
  constructor(
    @InjectRepository(EventLog)
    private readonly eventLogRepository: Repository<EventLog>,
  ) {}

  // ── Intercept logger ─────────────────────────────────────────────────────────
  async log(data: Partial<EventLog>) {
    try {
      await this.eventLogRepository.insert(data);
    } catch (err) {
      console.error('EventLog Error:', err.message);
    }
  }

  // ── Main log search ───────────────────────────────────────────────────────────
  async searchLog(searchData: searchLogDto, queryDto: paginationDto) {
    const page = Number(queryDto.page) || 1;
    const limit = Number(queryDto.limit) || 10;
    const offset = (page - 1) * limit;

    const {
      username,
      action,
      api,
      description,
      payload,
      query,
      params,
      fromDate,
      toDate,
    } = searchData;

    const qb = this.eventLogRepository
      .createQueryBuilder('eventLog')
      .leftJoin('users', 'u', 'u.id = eventLog.userId')
      .select([
        'eventLog.id',
        'eventLog.userId',
        'eventLog.action',
        'eventLog.payload',
        'eventLog.query',
        'eventLog.params',
        'eventLog.api',
        'eventLog.description',
        'eventLog.timeStamp',
        'u.username',
        'u.name',
      ]);


    // ── Filter by username / name ───────────────────────────────────────
    if (username?.trim()) {
      qb.andWhere('(u.username LIKE :username OR u.name LIKE :username)', {
        username: `%${username.trim()}%`,
      });
    }

    // ── Filter by action ────────────────────────────────────────────────
    if (action && !(action.length === 1 && action[0] === '')) {
      qb.andWhere(
        `(${action
          .map((_, i) => `eventLog.action = :a${i}`)
          .join(' OR ')})`,
        Object.fromEntries(action.map((v, i) => [`a${i}`, v])),
      );
    }

    // ── Filter by simple text columns ───────────────────────────────────
    if (api?.trim()) {
      qb.andWhere('eventLog.api LIKE :api', {
        api: `%${api.trim()}%`,
      });
    }

    if (description?.trim()) {
      qb.andWhere('eventLog.description LIKE :description', {
        description: `%${description.trim()}%`,
      });
    }

// payload
if (payload?.trim()) {
  const normalizedPayload = payload.trim().replace(/\s+/g, '');
  qb.andWhere(
    'REPLACE(REPLACE(REPLACE(CAST(eventLog.payload AS CHAR), " ", ""), "\n", ""), "\t", "") LIKE :payload',
    {
      payload: `%${normalizedPayload}%`,
    },
  );
}

// query
if (query?.trim()) {
  const normalizedQuery = query.trim().replace(/\s+/g, '');
  qb.andWhere(
    'REPLACE(REPLACE(REPLACE(CAST(eventLog.query AS CHAR), " ", ""), "\n", ""), "\t", "") LIKE :query',
    {
      query: `%${normalizedQuery}%`,
    },
  );
}

// params
if (params?.trim()) {
  const normalizedParams = params.trim().replace(/\s+/g, '');
  qb.andWhere(
    'REPLACE(REPLACE(REPLACE(CAST(eventLog.params AS CHAR), " ", ""), "\n", ""), "\t", "") LIKE :params',
    {
      params: `%${normalizedParams}%`,
    },
  );
}
    // ── Filter by date range ─────────────────────────────────────────────
    if (fromDate && toDate) {
      qb.andWhere('eventLog.timeStamp BETWEEN :fromDate AND :toDate', {
        fromDate: new Date(fromDate),
        toDate: new Date(toDate),
      });
    } else if (fromDate) {
      qb.andWhere('eventLog.timeStamp >= :fromDate', {
        fromDate: new Date(fromDate),
      });
    } else if (toDate) {
      qb.andWhere('eventLog.timeStamp <= :toDate', {
        toDate: new Date(toDate),
      });
    }

    // ── Count query ────────────────────────────────
    const total = await qb.clone().getCount();

    // ── Paginated query ────────────────────────────────────────────────
    const rows = await qb
      .clone()
      .orderBy('eventLog.id', 'DESC')
      .offset(offset)
      .limit(limit)
      .getRawMany();

    const data = rows.map((row) => ({
      id: row.eventLog_id,
      userId: row.eventLog_userId,
      username: row.u_username || null,
      name: row.u_name || null,
      action: row.eventLog_action,
      payload: row.eventLog_payload,
      query: row.eventLog_query,
      params: row.eventLog_params,
      api: row.eventLog_api,
      description: row.eventLog_description,
      timeStamp: row.eventLog_timeStamp,
    }));

    return {
      data,
      total,
      page,
      limit,
    };
  }
}