import 'reflect-metadata';
import {BaseModel, Field, Model} from '@toolkit/data/pads/model';
import * as s from '@toolkit/data/pads/schema';

export type MinderPriority = 'high' | 'medium' | 'low';
export type MinderState = 'new' | 'active' | 'waiting' | 'done';

/**
 * Minder model - represents a task/reminder item
 */
@Model({name: 'minders'})
export class Minder extends BaseModel {
  @Field(s.TString)
  title!: string;

  @Field(s.TString)
  text?: string;

  @Field(s.TString)
  priority!: MinderPriority;

  @Field(s.TString)
  state!: MinderState;

  @Field(s.TBool)
  pinned?: boolean;

  @Field(s.TInt)
  dueDate?: number;

  @Field(s.TString)
  project?: string;

  @Field(() => s.TArray(s.TString))
  tags?: string[];
}

/**
 * Project model - groups minders together
 */
@Model({name: 'projects'})
export class Project extends BaseModel {
  @Field(s.TString)
  name!: string;

  @Field(s.TString)
  color?: string;

  @Field(s.TString)
  icon?: string;
}
